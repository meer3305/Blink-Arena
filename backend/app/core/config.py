from pydantic import BaseModel


class Settings(BaseModel):
    app_name: str = "Blink Arena API"
    app_version: str = "1.0.0"
    database_url: str = "sqlite:///./blink_arena.db"
    top_limit: int = 10


settings = Settings()
