from __future__ import annotations

import json
from typing import Any

from app.config import settings


def append_vote(record: dict[str, Any]) -> None:
    with open(settings.votes_path, "a") as f:
        f.write(json.dumps(record) + "\n")


def read_votes() -> list[dict[str, Any]]:
    if not settings.votes_path.exists():
        return []
    with open(settings.votes_path) as f:
        return [json.loads(line) for line in f if line.strip()]
