from __future__ import annotations

import io
import logging
import os
import time
from contextlib import asynccontextmanager
from typing import Any

import numpy as np
import soundfile as sf
from fastapi import FastAPI, HTTPException
from fastapi.responses import Response
from pydantic import BaseModel

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("qwen_worker")

PORT = int(os.environ.get("QWEN_WORKER_PORT", "8102"))
MODEL_ID = "Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice"


class GenerateRequest(BaseModel):
    text: str
    params: dict[str, Any] = {}
    reference_audio_path: str | None = None


state: dict[str, Any] = {"model": None, "error": None, "speakers": [], "languages": []}


@asynccontextmanager
async def lifespan(app: FastAPI):
    try:
        import torch
        from qwen_tts import Qwen3TTSModel

        logger.info("Loading %s onto cuda...", MODEL_ID)
        model = Qwen3TTSModel.from_pretrained(MODEL_ID, device_map="cuda:0", dtype=torch.bfloat16)
        state["model"] = model
        state["speakers"] = model.get_supported_speakers() or []
        state["languages"] = model.get_supported_languages() or ["auto"]
        logger.info("Qwen3-TTS ready (speakers=%s)", state["speakers"])
    except Exception as exc:  # noqa: BLE001
        state["error"] = str(exc)
        logger.exception("Failed to load Qwen3-TTS")
    yield


app = FastAPI(title="Qwen3-TTS worker", lifespan=lifespan)


@app.get("/health")
async def health() -> dict[str, Any]:
    if state["model"] is not None:
        return {
            "status": "ready",
            "speakers": state["speakers"],
            "languages": state["languages"],
        }
    return {"status": "error", "error": state["error"]}


@app.post("/generate")
async def generate(body: GenerateRequest) -> Response:
    model = state["model"]
    if model is None:
        raise HTTPException(status_code=503, detail=state["error"] or "model not loaded")

    params = body.params
    started = time.perf_counter()
    try:
        # This is the CustomVoice checkpoint - it only supports named preset
        # speakers, not generate_voice_clone (that needs the Base checkpoint).
        speaker = params.get("speaker")
        if not speaker:
            raise ValueError("'speaker' is required")
        wavs, sr = model.generate_custom_voice(
            text=body.text,
            language=params.get("language", "auto"),
            speaker=speaker,
            instruct=params.get("instruct") or None,
        )
    except Exception as exc:  # noqa: BLE001
        raise HTTPException(status_code=500, detail=str(exc)) from exc
    generation_time_s = time.perf_counter() - started

    audio = np.asarray(wavs[0])
    buf = io.BytesIO()
    sf.write(buf, audio, sr, format="WAV")
    return Response(
        content=buf.getvalue(),
        media_type="audio/wav",
        headers={"X-Generation-Time-S": str(generation_time_s)},
    )


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="127.0.0.1", port=PORT)
