from __future__ import annotations

from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from enum import Enum
from typing import Any

import numpy as np


class ParamType(str, Enum):
    NUMBER = "number"
    SELECT = "select"
    TEXT = "text"
    BOOLEAN = "boolean"


@dataclass
class ParamSpec:
    key: str
    label: str
    type: ParamType
    default: Any
    min: float | None = None
    max: float | None = None
    step: float | None = None
    options: list[dict[str, Any]] | None = None
    help_text: str | None = None
    multiline: bool = False


@dataclass
class GenerationResult:
    audio: np.ndarray
    sample_rate: int
    time_to_first_audio_s: float
    generation_time_s: float
    audio_duration_s: float

    @property
    def rtf(self) -> float:
        if self.audio_duration_s <= 0:
            return 0.0
        return self.generation_time_s / self.audio_duration_s


@dataclass
class ModelLoadState:
    status: str = "unloaded"  # "unloaded" | "ready" | "unavailable"
    error: str | None = None


class TTSAdapter(ABC):
    id: str
    display_name: str
    description: str = ""
    supports_reference_audio: bool = False
    default_sample_rate: int = 24000

    def __init__(self) -> None:
        self.load_state = ModelLoadState()

    @abstractmethod
    def get_param_schema(self) -> list[ParamSpec]:
        """Return the parameter controls this model exposes to the UI."""

    @abstractmethod
    def load(self) -> None:
        """Load model weights onto the GPU. Raise on failure - the registry
        catches this and marks the model unavailable rather than crashing
        the app."""

    @abstractmethod
    def generate(
        self,
        text: str,
        params: dict[str, Any],
        reference_audio_path: str | None = None,
    ) -> GenerationResult:
        """Synthesize audio for `text` using the given validated params."""
