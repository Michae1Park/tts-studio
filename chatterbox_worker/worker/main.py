from __future__ import annotations

import io
import logging
import os
import time
from contextlib import asynccontextmanager
from typing import Any

import soundfile as sf
from fastapi import FastAPI, HTTPException
from fastapi.responses import Response
from pydantic import BaseModel

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("chatterbox_worker")

PORT = int(os.environ.get("CHATTERBOX_WORKER_PORT", "8101"))


class GenerateRequest(BaseModel):
    text: str
    params: dict[str, Any] = {}
    reference_audio_path: str | None = None


state: dict[str, Any] = {"model": None, "error": None}


@asynccontextmanager
async def lifespan(app: FastAPI):
    try:
        from chatterbox.tts_turbo import ChatterboxTurboTTS

        logger.info("Loading Chatterbox-Nano onto cuda...")
        state["model"] = ChatterboxTurboTTS.from_pretrained(device="cuda", nano=True)
        logger.info("Chatterbox-Nano ready (sample_rate=%s)", state["model"].sr)
    except Exception as exc:  # noqa: BLE001
        state["error"] = str(exc)
        logger.exception("Failed to load Chatterbox-Nano")
    yield


app = FastAPI(title="Chatterbox-Nano worker", lifespan=lifespan)


@app.get("/health")
async def health() -> dict[str, Any]:
    if state["model"] is not None:
        return {"status": "ready", "sample_rate": state["model"].sr}
    return {"status": "error", "error": state["error"]}


@app.post("/generate")
async def generate(body: GenerateRequest) -> Response:
    model = state["model"]
    if model is None:
        raise HTTPException(status_code=503, detail=state["error"] or "model not loaded")

    params = body.params
    started = time.perf_counter()
    try:
        wav = model.generate(
            body.text,
            repetition_penalty=params.get("repetition_penalty", 1.2),
            top_p=params.get("top_p", 0.95),
            top_k=params.get("top_k", 1000),
            temperature=params.get("temperature", 0.8),
            norm_loudness=params.get("norm_loudness", True),
            audio_prompt_path=body.reference_audio_path,
        )
    except Exception as exc:  # noqa: BLE001
        raise HTTPException(status_code=500, detail=str(exc)) from exc
    generation_time_s = time.perf_counter() - started

    audio = wav.squeeze(0).cpu().numpy()
    buf = io.BytesIO()
    sf.write(buf, audio, model.sr, format="WAV")
    return Response(
        content=buf.getvalue(),
        media_type="audio/wav",
        headers={"X-Generation-Time-S": str(generation_time_s)},
    )


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="127.0.0.1", port=PORT)
