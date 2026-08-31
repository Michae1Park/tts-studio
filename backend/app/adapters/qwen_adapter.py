from __future__ import annotations

from typing import Any

from app.adapters.base import GenerationResult, ParamSpec, ParamType, TTSAdapter
from app.adapters.worker_client import call_worker_generate, wait_for_worker_ready
from app.config import settings


class QwenAdapter(TTSAdapter):
    id = "qwen3-tts"
    display_name = "Qwen3-TTS CustomVoice (0.6B)"
    description = (
        "Alibaba's multilingual TTS model with a catalog of named speakers and a "
        "free-text style/prosody instruction field. This is the CustomVoice "
        "checkpoint, which does not support voice cloning (that requires the "
        "separate Qwen3-TTS-Base checkpoint)."
    )
    supports_reference_audio = False
    default_sample_rate = 24000

    def __init__(self) -> None:
        super().__init__()
        self._speakers: list[str] = []
        self._languages: list[str] = ["auto"]

    def get_param_schema(self) -> list[ParamSpec]:
        speakers = self._speakers or ["<worker unavailable>"]
        languages = self._languages or ["auto"]
        default_language = "auto" if "auto" in languages else languages[0]
        return [
            ParamSpec(
                key="speaker",
                label="Speaker",
                type=ParamType.SELECT,
                default=speakers[0],
                options=[{"value": s, "label": s} for s in speakers],
            ),
            ParamSpec(
                key="language",
                label="Language",
                type=ParamType.SELECT,
                default=default_language,
                options=[{"value": lang, "label": lang} for lang in languages],
            ),
            ParamSpec(
                key="instruct",
                label="Style instruction",
                type=ParamType.TEXT,
                default="",
                multiline=True,
                help_text='Free-text style/prosody guidance, e.g. "speak slowly and sadly".',
            ),
        ]

    def load(self) -> None:
        health = wait_for_worker_ready(settings.qwen_worker_url, settings.worker_ready_timeout_s)
        self._speakers = health.get("speakers") or []
        self._languages = health.get("languages") or ["Auto"]

    def generate(
        self,
        text: str,
        params: dict[str, Any],
        reference_audio_path: str | None = None,
    ) -> GenerationResult:
        return call_worker_generate(settings.qwen_worker_url, text, params, reference_audio_path)
