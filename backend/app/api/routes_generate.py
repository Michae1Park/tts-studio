from __future__ import annotations

import time

from fastapi import APIRouter, Request, UploadFile

from app.core.audio_store import (
    media_url_for,
    read_audio_info,
    save_generated_audio,
    save_upload,
    upload_path_for,
)
from app.core.errors import (
    GenerationError,
    ModelNotFoundError,
    ModelUnavailableError,
    ReferenceAudioNotFoundError,
    ReferenceAudioRequiredError,
)
from app.core.schemas import GenerateRequest, GenerateResponse, MetricsOut, ReferenceAudioOut
from app.core.validation import validate_params

router = APIRouter()


@router.post("/reference-audio", response_model=ReferenceAudioOut)
async def upload_reference_audio(file: UploadFile) -> ReferenceAudioOut:
    raw_bytes = await file.read()
    suffix = "." + file.filename.rsplit(".", 1)[-1] if file.filename and "." in file.filename else ".wav"
    reference_id, path = save_upload(raw_bytes, suffix=suffix)
    duration_s, sample_rate = read_audio_info(path)
    return ReferenceAudioOut(
        reference_id=reference_id,
        filename=file.filename or path.name,
        duration_s=duration_s,
        sample_rate=sample_rate,
    )


@router.post("/generate", response_model=GenerateResponse)
async def generate(request: Request, body: GenerateRequest) -> GenerateResponse:
    registry = request.app.state.registry
    adapter = registry.get(body.model_id)
    if adapter is None:
        raise ModelNotFoundError(f"Unknown model id '{body.model_id}'")
    if adapter.load_state.status != "ready":
        raise ModelUnavailableError(
            adapter.load_state.error or f"Model '{body.model_id}' is not available"
        )

    reference_audio_path = None
    if body.reference_audio_id:
        if not adapter.supports_reference_audio:
            raise ReferenceAudioRequiredError(
                f"Model '{body.model_id}' does not support reference audio"
            )
        path = upload_path_for(body.reference_audio_id)
        if path is None:
            raise ReferenceAudioNotFoundError(
                f"Reference audio '{body.reference_audio_id}' not found"
            )
        reference_audio_path = str(path)

    validated_params = validate_params(body.params, adapter.get_param_schema())

    try:
        started = time.perf_counter()
        result = adapter.generate(body.text, validated_params, reference_audio_path)
        elapsed = time.perf_counter() - started
    except Exception as exc:  # noqa: BLE001 - surface as a clean 500 to the client
        raise GenerationError(f"Generation failed: {exc}") from exc

    generation_time_s = result.generation_time_s or elapsed
    generation_id, out_path = save_generated_audio(result.audio, result.sample_rate)

    return GenerateResponse(
        generation_id=generation_id,
        model_id=body.model_id,
        audio_url=media_url_for(out_path),
        sample_rate=result.sample_rate,
        metrics=MetricsOut(
            time_to_first_audio_s=result.time_to_first_audio_s,
            generation_time_s=generation_time_s,
            audio_duration_s=result.audio_duration_s,
            rtf=result.rtf,
        ),
    )
