from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    anthropic_api_key: str = ""
    telegram_bot_token: str = ""
    database_url: str = "sqlite+aiosqlite:///./autopost.db"
    secret_key: str = "changeme"

    # WordPress REST API
    wp_url: str = ""
    wp_username: str = ""
    wp_app_password: str = ""

    # Meta Graph API (Instagram)
    meta_access_token: str = ""
    meta_ig_account_id: str = ""

    # LinkedIn
    linkedin_access_token: str = ""

    # X (Twitter) — OAuth 1.0a
    x_api_key: str = ""
    x_api_secret: str = ""
    x_access_token: str = ""
    x_access_secret: str = ""

    class Config:
        env_file = "../.env"
        extra = "ignore"


settings = Settings()
