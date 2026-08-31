# TTS Studio

A local laboratory for experimenting with open-source text-to-speech models and their
synthesis parameters: pick a model, tune its knobs, generate, and inspect the waveform
and inference performance stats.

**v1 scope ("core loop"):** text in -> model + parameters -> audio out, with a waveform
and basic timing stats (time-to-first-audio, generation time, RTF). See
[Later phases](#later-phases) for what's deliberately not built yet.

## Models

| Model | Params | Notes |
|---|---|---|
| [Chatterbox-Nano](https://huggingface.co/ResembleAI/chatterbox-nano) | 110M | Zero-shot voice cloning (reference clip must be **> 5s**), paralinguistic tags (`[laugh]`, `[sigh]`, `[cough]`, `[chuckle]`, `[gasp]`) typed in the text. Ships with a built-in default voice. |
| [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) | 82M | Fast, catalog of 19 named American-English voices. |
| [Qwen3-TTS-12Hz-0.6B-CustomVoice](https://huggingface.co/Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice) | 0.6B | Multilingual, 9 named speakers, free-text style instruction field. **Does not support voice cloning** - that requires the separate `Qwen3-TTS-...-Base` checkpoint, out of scope for v1. |

## Architecture

```
tts-studio/
  backend/            FastAPI app - main API, serves the frontend's requests.
                       Runs Kokoro in-process.
  chatterbox_worker/   Isolated process serving Chatterbox-Nano.
  qwen_worker/          Isolated process serving Qwen3-TTS.
  frontend/             React + TypeScript + Vite UI.
```

Chatterbox-Nano and Qwen3-TTS each run as their **own process with their own venv**,
proxied by the main backend over localhost HTTP
(`app/adapters/chatterbox_adapter.py`, `app/adapters/qwen_adapter.py`). This isn't
incidental - `chatterbox-tts` (nano/turbo variants) hard-pins `transformers==5.2.0`
while `qwen-tts` hard-pins `transformers==4.57.3`; no version of the two packages is
co-installable in one Python environment. Kokoro has no such pin and runs directly in
the main backend process.

## Prerequisites

- Python 3.12, [uv](https://docs.astral.sh/uv/getting-started/installation/)
- Node.js 20+, npm
- An NVIDIA GPU with CUDA (tested on a 40GB-class card; all three models together use
  well under that)
- `espeak-ng` shared library for Kokoro's grapheme-to-phoneme step - on Debian/Ubuntu
  this is `libespeak-ng1`, usually already present; if generation fails with an
  espeak-related error, install it (`apt-get install espeak-ng`, needs sudo)
- Optional: the `sox` CLI, used internally by `qwen-tts` for some audio format
  conversions. Its absence only logs a warning; core generation works without it. Install
  with `apt-get install sox` if you hit format issues with unusual input files.

`torch`/`torchaudio` are pulled from PyPI by `uv sync`, which on Linux ships CUDA
support already - no separate `--index-url` step needed on a standard setup. If `uv
sync` gives you a CPU-only build, add PyTorch's CUDA index
(`https://download.pytorch.org/whl/cuXXX` matching your driver) to that project's
`pyproject.toml`.

Model weights download on first run via the default Hugging Face cache
(`~/.cache/huggingface`) - expect the first startup to take a few minutes and need a
few GB of disk.

## Setup

```bash
cd backend && uv sync
cd ../chatterbox_worker && uv sync
cd ../qwen_worker && uv sync
cd ../frontend && npm install
```

## Running

Two terminals:

```bash
# Terminal 1: starts the Chatterbox and Qwen worker processes, then the main API
cd backend && ./run_dev.sh

# Terminal 2
cd frontend && npm run dev
```

Open http://localhost:5173. The Vite dev server proxies `/api` and `/media` to the
backend on port 8000 (see `frontend/vite.config.ts`), so no CORS setup is needed for
local dev.

`GET http://localhost:8000/api/health` reports per-model status - useful if a model
fails to load (e.g. a worker didn't start, or a dependency is missing) without
crashing the whole app; unavailable models still show up in the UI, disabled, with the
error visible on hover.

## Later phases

Deliberately out of scope for v1, roughly in the order they'd make sense to add:

- A/B blind comparison between two generations
- Spectrogram view alongside the waveform
- Streaming playback (Kokoro's generator API is already a natural fit)
- Voice mixing / speaker-embedding blending
- Text-normalization / pronunciation pipeline controls
- Qwen3-TTS-Base integration for voice cloning
- Multi-GPU support and request queueing
- Auth / multi-user support
- Deployment packaging (Docker, production ASGI config)
- Dynamic model load/unload (only matters once the roster outgrows one GPU's VRAM)
- Generation history/gallery (currently just ephemeral files in `backend/.data/outputs/`)
- Batch generation of multiple texts
