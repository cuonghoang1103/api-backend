from pydantic import SecretStr, Field
from pydantic_settings import BaseSettings, SettingsConfigDict

import pg


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_prefix="CHAT_", hide_input_in_errors=True)
    db: str = ""
    key: SecretStr = Field(min_length=32)
    model: str = "http://127.0.0.1:9000"
    daily: int = Field(2000, ge=1)

    @property
    def place(self) -> str:
        address = self.db or pg.url()
        return address.replace("postgresql://", "postgresql+psycopg://", 1)


settings = Settings()
