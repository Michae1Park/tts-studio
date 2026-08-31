from __future__ import annotations

from datetime import datetime, timezone
from typing import Any

from fastapi import APIRouter

from app.core.schemas import LeaderboardEntry, LeaderboardOut, VoteRequest
from app.core.vote_store import append_vote, read_votes

router = APIRouter()


@router.post("/compare/vote")
async def submit_vote(body: VoteRequest) -> dict[str, str]:
    record = body.model_dump()
    record["timestamp"] = datetime.now(timezone.utc).isoformat()
    append_vote(record)
    return {"status": "recorded"}


@router.get("/compare/leaderboard", response_model=LeaderboardOut)
async def get_leaderboard() -> LeaderboardOut:
    votes = read_votes()
    stats: dict[str, dict[str, Any]] = {}

    def touch(model_id: str, display_name: str) -> dict[str, Any]:
        entry = stats.setdefault(model_id, {"display_name": display_name, "wins": 0, "losses": 0, "ties": 0})
        entry["display_name"] = display_name  # keep the most recently seen label
        return entry

    for vote in votes:
        a, b, winner = vote["a"], vote["b"], vote["winner"]
        entry_a = touch(a["model_id"], a["display_name"])
        entry_b = touch(b["model_id"], b["display_name"])
        if winner == "a":
            entry_a["wins"] += 1
            entry_b["losses"] += 1
        elif winner == "b":
            entry_b["wins"] += 1
            entry_a["losses"] += 1
        else:
            entry_a["ties"] += 1
            entry_b["ties"] += 1

    entries = []
    for model_id, s in stats.items():
        comparisons = s["wins"] + s["losses"] + s["ties"]
        win_rate = s["wins"] / comparisons if comparisons else 0.0
        entries.append(
            LeaderboardEntry(
                model_id=model_id,
                display_name=s["display_name"],
                wins=s["wins"],
                losses=s["losses"],
                ties=s["ties"],
                comparisons=comparisons,
                win_rate=win_rate,
            )
        )
    entries.sort(key=lambda e: (-e.win_rate, -e.comparisons))

    return LeaderboardOut(entries=entries, total_votes=len(votes))
