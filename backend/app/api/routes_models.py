from fastapi import APIRouter, Request

from app.core.schemas import ModelInfo, ParamSpecOut

router = APIRouter()


@router.get("/models", response_model=list[ModelInfo])
async def list_models(request: Request) -> list[ModelInfo]:
    registry = request.app.state.registry
    result = []
    for adapter in registry.list_adapters():
        result.append(
            ModelInfo(
                id=adapter.id,
                display_name=adapter.display_name,
                description=adapter.description,
                status=adapter.load_state.status,  # type: ignore[arg-type]
                error=adapter.load_state.error,
                supports_reference_audio=adapter.supports_reference_audio,
                default_sample_rate=adapter.default_sample_rate,
                params=[ParamSpecOut(**spec.__dict__) for spec in adapter.get_param_schema()],
            )
        )
    return result
