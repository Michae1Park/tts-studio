from __future__ import annotations

from typing import Any

from app.adapters.base import GenerationResult, ParamSpec, ParamType, TTSAdapter
from app.adapters.worker_client import call_worker_generate, wait_for_worker_ready
from app.config import settings


class ChatterboxAdapter(TTSAdapter):
    id = "chatterbox-nano"
    display_name = "Chatterbox Nano (110M)"
    description = (
        "Resemble AI's fast, small TTS model with zero-shot voice cloning and "
        "paralinguistic tags ([laugh], [sigh], [cough], [chuckle], [gasp]) typed "
        "directly in the text. Ships with a built-in default voice."
    )
    supports_reference_audio = True
    default_sample_rate = 24000

    def get_param_schema(self) -> list[ParamSpec]:
        return [
            ParamSpec(
                key="temperature",
                label="Temperature",
                type=ParamType.NUMBER,
                default=0.8,
                min=0.05,
                max=2.0,
                step=0.05,
                help_text="Sampling randomness.",
            ),
            ParamSpec(
                key="top_p",
                label="Top-p",
                type=ParamType.NUMBER,
                default=0.95,
                min=0.0,
                max=1.0,
                step=0.01,
            ),
            ParamSpec(
                key="top_k",
                label="Top-k",
                type=ParamType.NUMBER,
                default=1000,
                min=1,
                max=2000,
                step=1,
            ),
            ParamSpec(
                key="repetition_penalty",
                label="Repetition penalty",
                type=ParamType.NUMBER,
                default=1.2,
                min=1.0,
                max=2.0,
                step=0.05,
            ),
            ParamSpec(
                key="norm_loudness",
                label="Normalize loudness",
                type=ParamType.BOOLEAN,
                default=True,
            ),
        ]

    def load(self) -> None:
        wait_for_worker_ready(settings.chatterbox_worker_url, settings.worker_ready_timeout_s)

    def generate(
        self,
        text: str,
        params: dict[str, Any],
        reference_audio_path: str | None = None,
    ) -> GenerationResult:
        return call_worker_generate(
            settings.chatterbox_worker_url, text, params, reference_audio_path
        )
