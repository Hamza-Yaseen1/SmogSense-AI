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

# Legacy feature patterns for backwards compatibility with tests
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

    # Build history with all columns needed for features
    history: dict[date, dict[str, float]] = {}
    for point in points:
        if point.date < today:
            # Store all available data from the observation point
            point_data: dict[str, float] = {
                "pm25_daily_avg": point.pm25_daily_avg
            }
            # Add weather data if available (Arshi's model needs these)
            if point.temperature_c is not None:
                point_data["temperature_c"] = point.temperature_c
            if point.humidity_percent is not None:
                point_data["humidity_percent"] = point.humidity_percent
            if point.wind_speed_kmh is not None:
                point_data["wind_speed_kmh"] = point.wind_speed_kmh
            
            history[point.date] = point_data
    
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
    history: dict[date, dict[str, float]],
    based_on_date: date,
) -> pd.DataFrame | None:
    """Build feature frame from historical data.
    
    Supports two feature patterns:
    1. Arshi's model features (pm25_daily_avg, pm25_yesterday_avg, temperature_c, etc.)
    2. Legacy test features (pm25_lag_1, pm25_rolling_mean_3, month, day, etc.)
    
    Args:
        features: Exact feature names required by the model
        history: Dict mapping date to dict of all columns (pm25_daily_avg, temperature_c, etc.)
        based_on_date: The base date (last complete historical day)
    
    Returns:
        DataFrame with one row and columns matching features, or None if data unavailable
    """
    forecast_date = based_on_date + timedelta(days=1)
    row: dict[str, float | int] = {}

    for feature in features:
        if not isinstance(feature, str):
            logger.warning(f"Feature is not a string: {feature}")
            return None

        # === Arshi's Model Features ===
        
        # PM2.5 features
        if feature == "pm25_daily_avg":
            if based_on_date not in history:
                logger.warning(f"Missing base date {based_on_date} for pm25_daily_avg")
                return None
            row[feature] = history[based_on_date]["pm25_daily_avg"]
            continue
            
        if feature == "pm25_yesterday_avg":
            yesterday = based_on_date - timedelta(days=1)
            if yesterday not in history:
                logger.warning(f"Missing yesterday {yesterday} for pm25_yesterday_avg")
                return None
            row[feature] = history[yesterday]["pm25_daily_avg"]
            continue
            
        if feature == "pm25_last_3_days_avg":
            # Average of base date and previous 2 days
            dates_needed = [based_on_date - timedelta(days=i) for i in range(3)]
            if not all(d in history for d in dates_needed):
                logger.warning(f"Missing dates for pm25_last_3_days_avg")
                return None
            values = [history[d]["pm25_daily_avg"] for d in dates_needed]
            row[feature] = sum(values) / len(values)
            continue
            
        if feature == "pm25_last_7_days_avg":
            # Average of base date and previous 6 days
            dates_needed = [based_on_date - timedelta(days=i) for i in range(7)]
            if not all(d in history for d in dates_needed):
                logger.warning(f"Missing dates for pm25_last_7_days_avg")
                return None
            values = [history[d]["pm25_daily_avg"] for d in dates_needed]
            row[feature] = sum(values) / len(values)
            continue
            
        # Weather features from base date
        if feature in ("temperature_c", "humidity_percent", "wind_speed_kmh"):
            if based_on_date not in history:
                logger.warning(f"Missing base date {based_on_date} for {feature}")
                return None
            if feature not in history[based_on_date]:
                logger.warning(f"Missing weather feature {feature} in historical data")
                return None
            row[feature] = history[based_on_date][feature]
            continue

        # === Legacy Test Features (for backwards compatibility) ===
        
        # Legacy lag pattern: pm25_lag_N
        lag_match = _LAG_PATTERN.fullmatch(feature)
        if lag_match is not None:
            lag_days = int(lag_match.group(1))
            if lag_days < 1:
                return None
            target_date = based_on_date - timedelta(days=lag_days - 1)
            if target_date not in history:
                return None
            row[feature] = history[target_date]["pm25_daily_avg"]
            continue

        # Legacy rolling mean pattern: pm25_rolling_mean_N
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
                values.append(history[target_date]["pm25_daily_avg"])
            row[feature] = sum(values) / window_days
            continue

        # Temporal features (forecast date-based, used by test features)
        if feature == "month":
            row[feature] = forecast_date.month
            continue
        if feature == "day":
            row[feature] = forecast_date.day
            continue
        if feature == "day_of_week":
            row[feature] = forecast_date.weekday()
            continue
        if feature == "day_of_year":
            row[feature] = forecast_date.timetuple().tm_yday
            continue

        # Unsupported feature
        logger.warning(f"Unsupported feature: {feature}")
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
