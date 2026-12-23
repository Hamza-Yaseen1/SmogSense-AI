"""Daily PM2.5 forecast service.

The generated forecast is kept fixed for the current local day while the latest
OpenAQ observation is fetched on every request. The cache is process-local and
in-memory only; production deployments with multiple workers or restarts need a
persistent store to guarantee the same daily forecast across instances.
"""

import logging
import math
import re
from dataclasses import dataclass
from datetime import date, timedelta
from typing import Any

import pandas as pd

from app.core.constants import SOURCE_NAME, STATION_NAME
from app.schemas.responses import (
    ForecastDetails,
    ForecastResponse,
    LatestObservation,
    ModelInfo,
)
from app.services import dataset_service, model_service, openaq_service
from app.utils.timezone import freshness_status, get_current_date, to_local

logger = logging.getLogger(__name__)

PM25_UNIT = "µg/m³"

_LAG_PATTERN = re.compile(r"^pm25_lag_(\d+)$")
_ROLLING_MEAN_PATTERN = re.compile(r"^pm25_rolling_mean_(\d+)$")


@dataclass(frozen=True)
class _DailyForecast:
    based_on_date: date | None
    forecast_date: date | None
    predicted_pm25: float | None


_daily_forecast_cache: dict[date, _DailyForecast] = {}


def clear_daily_forecast_cache() -> None:
    _daily_forecast_cache.clear()


async def get_forecast() -> ForecastResponse:
    observation = await openaq_service.get_latest_observation()
    model = model_service.get_model_service()
    metadata = model.metadata
    model_loaded = model.model_loaded
    selected_model_name = metadata.selected_model_name if model_loaded else None
    selected_model_mae = metadata.selected_model_mae if model_loaded else None
    baseline_mae = metadata.baseline_mae if model_loaded else None

    latest_observation = LatestObservation(
        pm25=observation.pm25,
        unit=observation.unit or PM25_UNIT,
        observed_at=to_local(observation.observed_at),
        freshness_status=freshness_status(observation.observed_at),
        station_name=STATION_NAME,
        source_name=SOURCE_NAME,
    )

    daily = _get_or_generate_daily_forecast(model)

    forecast = ForecastDetails(
        forecast_date=daily.forecast_date,
        predicted_pm25=daily.predicted_pm25,
        unit=PM25_UNIT,
        based_on_date=daily.based_on_date,
        model_name=selected_model_name,
        model_mae=selected_model_mae,
    )

    model_info = ModelInfo(
        selected_model_name=selected_model_name,
        selected_model_mae=selected_model_mae,
        baseline_mae=baseline_mae,
        model_loaded=model_loaded,
    )

    return ForecastResponse(
        latest_observation=latest_observation,
        forecast=forecast,
        model_info=model_info,
    )


def _get_or_generate_daily_forecast(model: Any) -> _DailyForecast:
    today = get_current_date()
    cached = _daily_forecast_cache.get(today)
    if cached is not None:
        return cached

    daily = _generate_daily_forecast(model, today)
    if daily.predicted_pm25 is not None:
        _daily_forecast_cache[today] = daily
    return daily


def _generate_daily_forecast(model: Any, today: date) -> _DailyForecast:
    try:
        points = dataset_service.get_observations()
    except dataset_service.DatasetUnavailableError:
        return _DailyForecast(None, None, None)

    history = {
        point.date: point.pm25_daily_avg
        for point in points
        if point.date < today
    }
    if not history:
        return _DailyForecast(None, None, None)

    based_on_date = max(history)
    if not model.model_loaded:
        return _DailyForecast(based_on_date, None, None)

    features = model.metadata.features
    if not features:
        return _DailyForecast(based_on_date, None, None)

    feature_frame = _build_feature_frame(features, history, based_on_date)
    if feature_frame is None:
        return _DailyForecast(based_on_date, None, None)

    predicted_pm25 = _predict(model, feature_frame)
    if predicted_pm25 is None:
        return _DailyForecast(based_on_date, None, None)

    return _DailyForecast(
        based_on_date,
        based_on_date + timedelta(days=1),
        predicted_pm25,
    )


def _build_feature_frame(
    features: list[str],
    history: dict[date, float],
    based_on_date: date,
) -> pd.DataFrame | None:
    forecast_date = based_on_date + timedelta(days=1)
    row: dict[str, float | int] = {}

    for feature in features:
        if not isinstance(feature, str):
            return None

        lag_match = _LAG_PATTERN.fullmatch(feature)
        if lag_match is not None:
            lag_days = int(lag_match.group(1))
            if lag_days < 1:
                return None
            target_date = based_on_date - timedelta(days=lag_days - 1)
            if target_date not in history:
                return None
            row[feature] = history[target_date]
            continue

        rolling_match = _ROLLING_MEAN_PATTERN.fullmatch(feature)
        if rolling_match is not None:
            window_days = int(rolling_match.group(1))
            if window_days < 1:
                return None
            start_date = based_on_date - timedelta(days=window_days - 1)
            values: list[float] = []
            for offset in range(window_days):
                target_date = start_date + timedelta(days=offset)
                if target_date not in history:
                    return None
                values.append(history[target_date])
            row[feature] = sum(values) / window_days
            continue

        if feature == "month":
            row[feature] = forecast_date.month
        elif feature == "day":
            row[feature] = forecast_date.day
        elif feature == "day_of_week":
            row[feature] = forecast_date.weekday()
        elif feature == "day_of_year":
            row[feature] = forecast_date.timetuple().tm_yday
        else:
            return None

    return pd.DataFrame([row], columns=features)


def _predict(model: Any, features: pd.DataFrame) -> float | None:
    try:
        prediction = model.predict(features)
    except Exception:
        logger.exception("Forecast prediction failed; forecast unavailable")
        return None

    try:
        value = prediction
        for _ in range(3):
            if isinstance(value, (str, bytes, bool)):
                return None
            if getattr(value, "ndim", None) == 0 and hasattr(value, "item"):
                value = value.item()
                continue
            if hasattr(value, "__iter__"):
                values = list(value)
                if not values:
                    return None
                value = values[0]
                continue
            break
        value = float(value)
    except (TypeError, ValueError, OverflowError):
        logger.warning("Forecast prediction could not be converted to a number")
        return None

    if not math.isfinite(value):
        logger.warning("Forecast prediction is not finite; forecast unavailable")
        return None

    return value
