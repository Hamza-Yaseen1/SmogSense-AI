import logging
import math
from datetime import date
from functools import lru_cache

import pandas as pd

from app.core.config import settings
from app.schemas.responses import ObservationPoint

logger = logging.getLogger(__name__)

# Column names in clean_daily_data.csv. Update these once Arshi supplies
# the real dataset, if its headers differ.
DATE_COLUMN = "date"
PM25_COLUMN = "pm25_daily_avg"
TEMPERATURE_COLUMN = "temperature_c"
HUMIDITY_COLUMN = "humidity_percent"
WIND_SPEED_COLUMN = "wind_speed_kmh"


class DatasetUnavailableError(RuntimeError):
    """Raised when the historical dataset cannot provide observations."""


def get_observations() -> list[ObservationPoint]:
    path = settings.dataset_path

    try:
        stat = path.stat()
    except OSError as exc:
        logger.warning("Historical dataset is not readable at %s: %s", path, exc)
        raise DatasetUnavailableError("Historical dataset is unavailable") from exc

    if not path.is_file() or stat.st_size == 0:
        logger.warning("Historical dataset is missing or empty at %s", path)
        raise DatasetUnavailableError("Historical dataset is unavailable")

    return list(_load_observations(str(path), stat.st_mtime_ns, stat.st_size))


def get_latest_date() -> date | None:
    try:
        points = get_observations()
    except DatasetUnavailableError:
        return None

    return points[-1].date if points else None


@lru_cache(maxsize=4)
def _load_observations(
    path: str,
    _mtime_ns: int,
    _size: int,
) -> tuple[ObservationPoint, ...]:
    try:
        frame = pd.read_csv(path)
        return _parse_frame(frame)
    except DatasetUnavailableError:
        raise
    except Exception as exc:
        logger.exception("Failed to read or parse historical dataset at %s", path)
        raise DatasetUnavailableError("Historical dataset is unavailable") from exc


def _is_finite_number(value: object) -> bool:
    if isinstance(value, bool) or pd.isna(value):
        return False
    try:
        return math.isfinite(float(value))
    except (TypeError, ValueError, OverflowError):
        return False


def _parse_frame(frame: pd.DataFrame) -> tuple[ObservationPoint, ...]:
    missing = [
        column
        for column in (DATE_COLUMN, PM25_COLUMN)
        if column not in frame.columns
    ]
    if missing:
        logger.error(
            "Historical dataset is missing required columns: %s",
            ", ".join(missing),
        )
        raise DatasetUnavailableError("Historical dataset is unavailable")

    # Check if weather columns are available
    has_temperature = TEMPERATURE_COLUMN in frame.columns
    has_humidity = HUMIDITY_COLUMN in frame.columns
    has_wind_speed = WIND_SPEED_COLUMN in frame.columns

    try:
        dates = pd.to_datetime(frame[DATE_COLUMN], errors="coerce").dt.date
        values = pd.to_numeric(frame[PM25_COLUMN], errors="coerce")
        
        # Parse weather columns if available
        temperature = pd.to_numeric(frame[TEMPERATURE_COLUMN], errors="coerce") if has_temperature else None
        humidity = pd.to_numeric(frame[HUMIDITY_COLUMN], errors="coerce") if has_humidity else None
        wind_speed = pd.to_numeric(frame[WIND_SPEED_COLUMN], errors="coerce") if has_wind_speed else None
    except Exception as exc:
        logger.exception("Failed to parse historical dataset columns")
        raise DatasetUnavailableError("Historical dataset is unavailable") from exc

    finite_mask = values.map(_is_finite_number)
    
    # Build points DataFrame with available columns
    points_data = {
        "observation_date": dates,
        "pm25_value": values
    }
    if has_temperature and temperature is not None:
        points_data["temperature_c"] = temperature
    if has_humidity and humidity is not None:
        points_data["humidity_percent"] = humidity
    if has_wind_speed and wind_speed is not None:
        points_data["wind_speed_kmh"] = wind_speed
        
    points = pd.DataFrame(points_data)[finite_mask].dropna(subset=["observation_date", "pm25_value"])
    points = points.drop_duplicates(
        subset="observation_date",
        keep="last",
    )
    points = points.sort_values("observation_date")

    if points.empty:
        logger.error("Historical dataset contains no usable observations")
        raise DatasetUnavailableError("Historical dataset is unavailable")

    # Build ObservationPoint objects with available fields
    result = []
    for row in points.itertuples(index=False):
        obs_dict = {
            "date": row.observation_date,
            "pm25_daily_avg": float(row.pm25_value),
        }
        if has_temperature and hasattr(row, "temperature_c") and _is_finite_number(row.temperature_c):
            obs_dict["temperature_c"] = float(row.temperature_c)
        if has_humidity and hasattr(row, "humidity_percent") and _is_finite_number(row.humidity_percent):
            obs_dict["humidity_percent"] = float(row.humidity_percent)
        if has_wind_speed and hasattr(row, "wind_speed_kmh") and _is_finite_number(row.wind_speed_kmh):
            obs_dict["wind_speed_kmh"] = float(row.wind_speed_kmh)
        
        result.append(ObservationPoint(**obs_dict))
    
    return tuple(result)
