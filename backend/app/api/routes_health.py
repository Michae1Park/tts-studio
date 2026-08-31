from fastapi import APIRouter, Request

from app.core.schemas import HealthOut

router = APIRouter()


@router.get("/health", response_model=HealthOut)
async def health(request: Request) -> HealthOut:
    registry = request.app.state.registry
    models = [
        {"id": adapter.id, "status": adapter.load_state.status, "error": adapter.load_state.error}
        for adapter in registry.list_adapters()
    ]
    return HealthOut(status="ok", models=models)
