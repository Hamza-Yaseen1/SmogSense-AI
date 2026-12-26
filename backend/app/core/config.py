from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

BACKEND_DIR = Path(__file__).resolve().parents[2]


class Settings(BaseSettings):
    APP_NAME: str = "SmogSense AI"
    APP_ENV: str = "development"

    OPENAQ_API_KEY: str = ""
    OPENAQ_LOCATION_ID: int = 4568423

    DATASET_PATH: str = "data/clean_daily_data.csv"

    MODEL_PATH: str = "models/model.joblib"
    MODEL_INFO_PATH: str = "models/model_info.json"

    TIMEZONE: str = "Asia/Karachi"

    CORS_ORIGINS: str = "http://localhost:3000,http://127.0.0.1:3000"

    model_config = SettingsConfigDict(
        env_file=BACKEND_DIR / ".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @property
    def cors_origins(self) -> list[str]:
        return [
            origin.strip()
            for origin in self.CORS_ORIGINS.split(",")
            if origin.strip()
        ]

    @property
    def dataset_path(self) -> Path:
        return self._resolve_path(self.DATASET_PATH)

    @property
    def model_path(self) -> Path:
        return self._resolve_path(self.MODEL_PATH)

    @property
    def model_info_path(self) -> Path:
        return self._resolve_path(self.MODEL_INFO_PATH)

    @staticmethod
    def _resolve_path(value: str) -> Path:
        path = Path(value).expanduser()
        return path if path.is_absolute() else BACKEND_DIR / path


settings = Settings()
