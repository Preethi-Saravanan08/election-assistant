"""
core/config.py
──────────────
Central settings loaded from environment variables via pydantic-settings.
Every other module imports `settings` from here — single source of truth.
"""
from pydantic_settings import BaseSettings, SettingsConfigDict
from functools import lru_cache


class Settings(BaseSettings):
    # ── App ──────────────────────────────────────────────────
    APP_NAME: str = "Election Assistant API"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = False

    # ── Database ─────────────────────────────────────────────
    # For SQLite (dev): sqlite:///./election.db
    # For Postgres (prod): postgresql://user:pass@host/db
    DATABASE_URL: str = "sqlite:///./election.db"

    # ── Security ─────────────────────────────────────────────
    SECRET_KEY: str = "dev-secret-key-change-in-production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30

    # ── AI (Anthropic) ───────────────────────────────────────
    ANTHROPIC_API_KEY: str = ""

    # ── CORS ─────────────────────────────────────────────────
    CORS_ORIGINS: list[str] = ["http://localhost:3000", "http://localhost:5173"]

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8"
    )


@lru_cache()
def get_settings() -> Settings:
    """Cached settings instance — imported as `settings` throughout the app."""
    return Settings()


settings = get_settings()
