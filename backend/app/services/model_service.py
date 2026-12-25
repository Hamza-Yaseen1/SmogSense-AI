import json
import logging
import math
from dataclasses import dataclass
from pathlib import Path
from typing import Any

import joblib

from app.core.config import settings

logger = logging.getLogger(__name__)


@dataclass(frozen=True)
class ModelMetadata:
    selected_model_name: str | None = None
    selected_model_mae: float | None = None
    baseline_mae: float | None = None
    features: list[str] | None = None

    @property
    def model_name(self) -> str | None:
        return self.selected_model_name

    @property
    def model_mae(self) -> float | None:
        return self.selected_model_mae


class ModelUnavailableError(RuntimeError):
    """Raised when a prediction is requested without a loaded model."""


class ModelService:
    def __init__(self, model_path: Path, metadata_path: Path) -> None:
        self._model_path = Path(model_path)
        self._metadata_path = Path(metadata_path)
        self._model: Any | None = None
        self._metadata = ModelMetadata()
        self._load_attempted = False

    @property
    def model_loaded(self) -> bool:
        return self._model is not None

    @property
    def model(self) -> Any | None:
        return self._model

    @property
    def metadata(self) -> ModelMetadata:
        return self._metadata

    def load(self) -> None:
        if self._load_attempted:
            return
        self._load_attempted = True
        self._model = None
        self._metadata = ModelMetadata()

        if not self._model_path.is_file():
            logger.warning(
                "Model artifact is missing at %s; model_loaded=False",
                self._model_path,
            )
            return

        try:
            model = joblib.load(self._model_path)
        except Exception:
            logger.exception(
                "Failed to load model artifact at %s; model_loaded=False",
                self._model_path,
            )
            return

        if model is None:
            logger.error(
                "Model artifact at %s contains no model; model_loaded=False",
                self._model_path,
            )
            return

        self._model = model
        self._metadata = self._load_metadata()
        logger.info("Loaded model artifact from %s", self._model_path)

    def predict(self, features: Any) -> Any:
        if self._model is None:
            raise ModelUnavailableError("Model is not loaded")
        predict = getattr(self._model, "predict", None)
        if not callable(predict):
            raise ModelUnavailableError("Loaded model does not support prediction")
        return predict(features)

    def _load_metadata(self) -> ModelMetadata:
        if not self._metadata_path.is_file():
            logger.warning(
                "Model metadata is missing at %s; metadata fields unavailable",
                self._metadata_path,
            )
            return ModelMetadata()

        try:
            with self._metadata_path.open("r", encoding="utf-8") as handle:
                payload = json.load(handle)
        except Exception:
            logger.exception(
                "Failed to load model metadata at %s; metadata fields unavailable",
                self._metadata_path,
            )
            return ModelMetadata()

        if not isinstance(payload, dict):
            logger.warning(
                "Model metadata at %s is not a JSON object; metadata fields unavailable",
                self._metadata_path,
            )
            return ModelMetadata()

        return ModelMetadata(
            selected_model_name=_first_string(
                payload,
                ("selected_model_name", "model_name"),
            ),
            selected_model_mae=_first_finite_float(
                payload,
                ("selected_model_mae", "model_mae"),
            ),
            baseline_mae=_first_finite_float(payload, ("baseline_mae",)),
            features=_first_features(payload),
        )


def _first_string(payload: dict[str, Any], keys: tuple[str, ...]) -> str | None:
    for key in keys:
        value = payload.get(key)
        if isinstance(value, str) and value.strip():
            return value.strip()
    return None


def _first_finite_float(
    payload: dict[str, Any],
    keys: tuple[str, ...],
) -> float | None:
    for key in keys:
        value = payload.get(key)
        if isinstance(value, bool) or not isinstance(value, (int, float)):
            continue
        number = float(value)
        if math.isfinite(number):
            return number
    return None


def _first_features(payload: dict[str, Any]) -> list[str] | None:
    for key in ("feature_columns", "features", "feature_names"):
        value = payload.get(key)
        if isinstance(value, list) and all(
            isinstance(item, str) and item.strip() for item in value
        ):
            return [item.strip() for item in value]
    return None


_model_service = ModelService(settings.model_path, settings.model_info_path)


def initialize_model_service(
    model_path: Path | None = None,
    metadata_path: Path | None = None,
) -> ModelService:
    global _model_service
    _model_service = ModelService(
        model_path if model_path is not None else settings.model_path,
        metadata_path if metadata_path is not None else settings.model_info_path,
    )
    _model_service.load()
    return _model_service


def get_model_service() -> ModelService:
    return _model_service
