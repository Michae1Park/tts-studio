from __future__ import annotations

import logging

from app.adapters.base import TTSAdapter

logger = logging.getLogger(__name__)


class ModelRegistry:
    def __init__(self, adapters: list[TTSAdapter]) -> None:
        self._adapters = {adapter.id: adapter for adapter in adapters}

    def load_all(self) -> None:
        for adapter in self._adapters.values():
            try:
                adapter.load()
                adapter.load_state.status = "ready"
                adapter.load_state.error = None
                logger.info("Loaded model %s", adapter.id)
            except Exception as exc:  # noqa: BLE001 - isolate failures per model
                adapter.load_state.status = "unavailable"
                adapter.load_state.error = str(exc)
                logger.exception("Failed to load model %s", adapter.id)

    def list_adapters(self) -> list[TTSAdapter]:
        return list(self._adapters.values())

    def get(self, model_id: str) -> TTSAdapter | None:
        return self._adapters.get(model_id)
