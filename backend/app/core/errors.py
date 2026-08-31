from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse


class AppError(Exception):
    status_code: int = 500

    def __init__(self, message: str) -> None:
        super().__init__(message)
        self.message = message


class ModelNotFoundError(AppError):
    status_code = 404


class ModelUnavailableError(AppError):
    status_code = 503


class UnsupportedParamError(AppError):
    status_code = 400


class ReferenceAudioRequiredError(AppError):
    status_code = 422


class ReferenceAudioNotFoundError(AppError):
    status_code = 404


class GenerationError(AppError):
    status_code = 500


def register_exception_handlers(app: FastAPI) -> None:
    @app.exception_handler(AppError)
    async def handle_app_error(request: Request, exc: AppError) -> JSONResponse:
        return JSONResponse(status_code=exc.status_code, content={"detail": exc.message})
