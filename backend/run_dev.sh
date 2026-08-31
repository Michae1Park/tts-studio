#!/usr/bin/env bash
# Starts the Chatterbox-Nano and Qwen3-TTS worker processes (each in their own
# isolated venv - see ../chatterbox_worker/ and ../qwen_worker/ for why) in the
# background, then runs the main API in the foreground. Ctrl+C stops everything.
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

cleanup() {
    echo "Stopping workers..."
    kill "${CHATTERBOX_PID:-}" "${QWEN_PID:-}" 2>/dev/null || true
}
trap cleanup EXIT

(cd "$ROOT_DIR/chatterbox_worker" && uv run python worker/main.py) &
CHATTERBOX_PID=$!

(cd "$ROOT_DIR/qwen_worker" && uv run python worker/main.py) &
QWEN_PID=$!

cd "$ROOT_DIR/backend"
uv run uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
