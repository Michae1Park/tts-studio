from __future__ import annotations

import time
from typing import Any

import numpy as np

from app.adapters.base import GenerationResult, ParamSpec, ParamType, TTSAdapter

# American-English voices (lang_code='a') from the hexgrad/Kokoro-82M voice
# catalog. v1 is English-only; British/other-language voices are a later-phase
# addition alongside per-language `lang_code` selection.
VOICES = [
    "af_heart", "af_alloy", "af_aoede", "af_bella", "af_jessica", "af_kore",
    "af_nicole", "af_nova", "af_river", "af_sarah", "af_sky",
    "am_adam", "am_echo", "am_eric", "am_fenrir", "am_liam", "am_michael",
    "am_onyx", "am_puck", "am_santa",
]


class KokoroAdapter(TTSAdapter):
    id = "kokoro"
    display_name = "Kokoro (82M)"
    description = "Fast, lightweight open-weight TTS with a catalog of named American-English voices."
    supports_reference_audio = False
    default_sample_rate = 24000

    def __init__(self) -> None:
        super().__init__()
        self._pipeline = None

    def get_param_schema(self) -> list[ParamSpec]:
        return [
            ParamSpec(
                key="voice",
                label="Voice",
                type=ParamType.SELECT,
                default="af_heart",
                options=[{"value": v, "label": v} for v in VOICES],
            ),
            ParamSpec(
                key="speed",
                label="Speed",
                type=ParamType.NUMBER,
                default=1.0,
                min=0.5,
                max=2.0,
                step=0.05,
            ),
        ]

    def load(self) -> None:
        from kokoro import KPipeline

        self._pipeline = KPipeline(lang_code="a")

    def generate(
        self,
        text: str,
        params: dict[str, Any],
        reference_audio_path: str | None = None,
    ) -> GenerationResult:
        assert self._pipeline is not None, "KokoroAdapter.load() was not called"

        generator = self._pipeline(text, voice=params["voice"], speed=params["speed"])

        started = time.perf_counter()
        chunks: list[np.ndarray] = []
        time_to_first_audio_s = 0.0
        for graphemes, phonemes, audio in generator:
            if not chunks:
                time_to_first_audio_s = time.perf_counter() - started
            chunks.append(np.asarray(audio))
        generation_time_s = time.perf_counter() - started

        audio = np.concatenate(chunks) if chunks else np.zeros(0, dtype=np.float32)
        audio_duration_s = len(audio) / self.default_sample_rate

        return GenerationResult(
            audio=audio,
            sample_rate=self.default_sample_rate,
            time_to_first_audio_s=time_to_first_audio_s or generation_time_s,
            generation_time_s=generation_time_s,
            audio_duration_s=audio_duration_s,
        )
