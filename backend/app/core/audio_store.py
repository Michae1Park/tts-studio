from __future__ import annotations

import uuid
from pathlib import Path

import numpy as np
import soundfile as sf

from app.config import settings


def ensure_data_dirs() -> None:
    settings.uploads_dir.mkdir(parents=True, exist_ok=True)
    settings.outputs_dir.mkdir(parents=True, exist_ok=True)


def save_upload(raw_bytes: bytes, suffix: str = ".wav") -> tuple[str, Path]:
    reference_id = uuid.uuid4().hex
    path = settings.uploads_dir / f"{reference_id}{suffix}"
    path.write_bytes(raw_bytes)
    return reference_id, path


def read_audio_info(path: Path) -> tuple[float, int]:
    info = sf.info(str(path))
    return info.duration, info.samplerate


def save_generated_audio(audio: np.ndarray, sample_rate: int) -> tuple[str, Path]:
    generation_id = uuid.uuid4().hex
    path = settings.outputs_dir / f"{generation_id}.wav"
    sf.write(str(path), audio, sample_rate)
    return generation_id, path


def upload_path_for(reference_id: str) -> Path | None:
    matches = list(settings.uploads_dir.glob(f"{reference_id}.*"))
    return matches[0] if matches else None


def media_url_for(path: Path) -> str:
    return f"/media/{path.parent.name}/{path.name}"
