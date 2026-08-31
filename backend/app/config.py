from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    host: str = "0.0.0.0"
    port: int = 8000
    cors_origins: str = "http://localhost:5173"
    data_dir: str = ".data"
    chatterbox_worker_url: str = "http://127.0.0.1:8101"
    qwen_worker_url: str = "http://127.0.0.1:8102"
    worker_ready_timeout_s: float = 600.0

    @property
    def cors_origin_list(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]

    @property
    def uploads_dir(self) -> Path:
        # Absolute, since paths are handed to the chatterbox/qwen worker
        # processes, which run with a different cwd.
        return Path(self.data_dir).resolve() / "uploads"

    @property
    def outputs_dir(self) -> Path:
        return Path(self.data_dir).resolve() / "outputs"

    @property
    def votes_path(self) -> Path:
        return Path(self.data_dir).resolve() / "votes.jsonl"


settings = Settings()
