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

    try:
        dates = pd.to_datetime(frame[DATE_COLUMN], errors="coerce").dt.date
        values = pd.to_numeric(frame[PM25_COLUMN], errors="coerce")
    except Exception as exc:
        logger.exception("Failed to parse historical dataset columns")
        raise DatasetUnavailableError("Historical dataset is unavailable") from exc

    finite_mask = values.map(_is_finite_number)
    points = pd.DataFrame(
        {"observation_date": dates, "pm25_value": values}
    )[finite_mask].dropna()
    points = points.drop_duplicates(
        subset="observation_date",
        keep="last",
    )
    points = points.sort_values("observation_date")

    if points.empty:
        logger.error("Historical dataset contains no usable observations")
        raise DatasetUnavailableError("Historical dataset is unavailable")

    return tuple(
        ObservationPoint(
            date=row.observation_date,
            pm25_daily_avg=float(row.pm25_value),
        )
        for row in points.itertuples(index=False)
    )
