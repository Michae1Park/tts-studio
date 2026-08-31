from __future__ import annotations

from typing import Any, Literal

from pydantic import BaseModel

from app.adapters.base import ParamType


class ParamSpecOut(BaseModel):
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


class ModelInfo(BaseModel):
    id: str
    display_name: str
    description: str
    status: Literal["ready", "unavailable"]
    error: str | None = None
    supports_reference_audio: bool
    default_sample_rate: int
    params: list[ParamSpecOut]


class ReferenceAudioOut(BaseModel):
    reference_id: str
    filename: str
    duration_s: float
    sample_rate: int


class GenerateRequest(BaseModel):
    model_id: str
    text: str
    params: dict[str, Any] = {}
    reference_audio_id: str | None = None


class MetricsOut(BaseModel):
    time_to_first_audio_s: float
    generation_time_s: float
    audio_duration_s: float
    rtf: float


class GenerateResponse(BaseModel):
    generation_id: str
    model_id: str
    audio_url: str
    sample_rate: int
    metrics: MetricsOut


class HealthOut(BaseModel):
    status: str
    models: list[dict[str, Any]]


class CompareEntry(BaseModel):
    model_id: str
    display_name: str
    params: dict[str, Any]
    generation_id: str
    metrics: MetricsOut


class VoteRequest(BaseModel):
    text: str
    a: CompareEntry
    b: CompareEntry
    winner: Literal["a", "b", "tie"]


class LeaderboardEntry(BaseModel):
    model_id: str
    display_name: str
    wins: int
    losses: int
    ties: int
    comparisons: int
    win_rate: float


class LeaderboardOut(BaseModel):
    entries: list[LeaderboardEntry]
    total_votes: int
