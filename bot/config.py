from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    telegram_bot_token: str = ""
    database_url: str = "sqlite+aiosqlite:///./autopost.db"
    backend_url: str = "http://localhost:8020"

    class Config:
        env_file = "../.env"
        extra = "ignore"


settings = Settings()
