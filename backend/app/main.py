from __future__ import annotations

import logging
from contextlib import asynccontextmanager

logging.basicConfig(level=logging.INFO)

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.adapters.chatterbox_adapter import ChatterboxAdapter
from app.adapters.kokoro_adapter import KokoroAdapter
from app.adapters.qwen_adapter import QwenAdapter
from app.api.routes_compare import router as compare_router
from app.api.routes_generate import router as generate_router
from app.api.routes_health import router as health_router
from app.api.routes_models import router as models_router
from app.config import settings
from app.core.audio_store import ensure_data_dirs
from app.core.errors import register_exception_handlers
from app.core.registry import ModelRegistry


@asynccontextmanager
async def lifespan(app: FastAPI):
    ensure_data_dirs()
    registry = ModelRegistry([ChatterboxAdapter(), KokoroAdapter(), QwenAdapter()])
    registry.load_all()
    app.state.registry = registry
    yield


app = FastAPI(title="TTS Studio API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_methods=["*"],
    allow_headers=["*"],
)

register_exception_handlers(app)

app.include_router(health_router, prefix="/api")
app.include_router(models_router, prefix="/api")
app.include_router(generate_router, prefix="/api")
app.include_router(compare_router, prefix="/api")

app.mount("/media", StaticFiles(directory=settings.data_dir), name="media")
