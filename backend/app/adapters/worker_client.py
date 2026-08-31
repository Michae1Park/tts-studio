from __future__ import annotations

import io
import time

import httpx
import numpy as np
import soundfile as sf

from app.adapters.base import GenerationResult
from app.config import settings


class WorkerUnavailableError(Exception):
    pass


def wait_for_worker_ready(base_url: str, timeout_s: float) -> dict:
    """Poll a worker process's /health until it reports ready, or raise.

    Workers load model weights in their own startup lifespan, which can take
    a while on first run (download + GPU load), so this blocks with a
    generous timeout rather than failing fast on the first connection
    attempt.
    """
    deadline = time.monotonic() + timeout_s
    last_error: str | None = None
    while time.monotonic() < deadline:
        try:
            resp = httpx.get(f"{base_url}/health", timeout=5.0)
            body = resp.json()
        except httpx.RequestError as exc:
            last_error = f"worker at {base_url} is not reachable ({exc}); is it running?"
            time.sleep(1.0)
            continue

        status = body.get("status")
        if status == "ready":
            return body
        if status == "error":
            raise WorkerUnavailableError(body.get("error") or "worker reported an error")
        time.sleep(1.0)

    raise WorkerUnavailableError(last_error or f"worker at {base_url} did not become ready in time")


def call_worker_generate(
    base_url: str,
    text: str,
    params: dict,
    reference_audio_path: str | None,
    request_timeout_s: float = 300.0,
) -> GenerationResult:
    response = httpx.post(
        f"{base_url}/generate",
        json={"text": text, "params": params, "reference_audio_path": reference_audio_path},
        timeout=request_timeout_s,
    )
    if response.status_code >= 400:
        detail = response.json().get("detail", response.text)
        raise WorkerUnavailableError(detail)

    generation_time_s = float(response.headers.get("X-Generation-Time-S", 0.0))
    audio, sample_rate = sf.read(io.BytesIO(response.content), dtype="float32")
    audio = np.asarray(audio)
    audio_duration_s = len(audio) / sample_rate if sample_rate else 0.0

    return GenerationResult(
        audio=audio,
        sample_rate=sample_rate,
        time_to_first_audio_s=generation_time_s,
        generation_time_s=generation_time_s,
        audio_duration_s=audio_duration_s,
    )
