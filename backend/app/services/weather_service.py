"""Live weather service backed by Open-Meteo.

Fetches current Lahore weather (temperature, humidity, wind speed, precipitation)
from the keyless Open-Meteo forecast API. Successful responses are cached briefly
because current conditions update frequently while the dashboard polls less often.
Failures return an explicit unavailable snapshot instead of fabricated values.
"""

import asyncio
import logging
import math
import time
from dataclasses import dataclass
from datetime import datetime
from zoneinfo import ZoneInfo

import httpx

from app.core.config import settings

logger = logging.getLogger(__name__)

OPEN_METEO_BASE_URL = "https://api.open-meteo.com/v1/forecast"
OPEN_METEO_TIMEOUT_SECONDS = 10.0
OPEN_METEO_MAX_ATTEMPTS = 2
OPEN_METEO_RETRY_DELAY_SECONDS = 1.0
WEATHER_CACHE_TTL_SECONDS = 600.0
LAHORE_LATITUDE = 31.491676
LAHORE_LONGITUDE = 74.313288
WEATHER_SOURCE_NAME = "Open-Meteo"
WEATHER_VARIABLES = (
    "temperature_2m",
    "relative_humidity_2m",
    "wind_speed_10m",
    "precipitation",
)
_RETRYABLE_STATUS_CODES = frozenset({429, 500, 502, 503, 504})
_FIELD_MAP = (
    ("temperature_2m", "temperature_c"),
    ("relative_humidity_2m", "humidity_percent"),
    ("wind_speed_10m", "wind_speed_kmh"),
    ("precipitation", "precipitation_mm"),
)


@dataclass(frozen=True)
class WeatherSnapshot:
    temperature_c: float | None
    humidity_percent: float | None
    wind_speed_kmh: float | None
    precipitation_mm: float | None
    observed_at: datetime | None
    status: str


_cached_weather: WeatherSnapshot | None = None
_cached_at: float = 0.0


def clear_weather_cache() -> None:
    global _cached_weather, _cached_at
    _cached_weather = None
    _cached_at = 0.0


async def get_weather() -> WeatherSnapshot:
    global _cached_weather, _cached_at

    now = time.monotonic()
    if _cached_weather is not None and (now - _cached_at) < WEATHER_CACHE_TTL_SECONDS:
        return _cached_weather

    snapshot = await _fetch_weather()
    if snapshot.status == "available":
        _cached_weather = snapshot
        _cached_at = time.monotonic()
    return snapshot


def _build_weather_url() -> str:
    variables = ",".join(WEATHER_VARIABLES)
    return (
        f"{OPEN_METEO_BASE_URL}?latitude={LAHORE_LATITUDE}"
        f"&longitude={LAHORE_LONGITUDE}"
        f"&current={variables}"
        f"&hourly={variables}"
        f"&timezone=Asia%2FKarachi"
        f"&forecast_days=2"
    )


def _unavailable() -> WeatherSnapshot:
    return WeatherSnapshot(
        temperature_c=None,
        humidity_percent=None,
        wind_speed_kmh=None,
        precipitation_mm=None,
        observed_at=None,
        status="unavailable",
    )


async def _fetch_weather() -> WeatherSnapshot:
    url = _build_weather_url()

    for attempt in range(1, OPEN_METEO_MAX_ATTEMPTS + 1):
        try:
            async with httpx.AsyncClient(
                timeout=OPEN_METEO_TIMEOUT_SECONDS
            ) as client:
                response = await client.get(url)
        except httpx.HTTPError as exc:
            logger.warning(
                "Open-Meteo request failed (attempt %d/%d): %s",
                attempt,
                OPEN_METEO_MAX_ATTEMPTS,
                exc,
            )
            if attempt < OPEN_METEO_MAX_ATTEMPTS:
                await asyncio.sleep(OPEN_METEO_RETRY_DELAY_SECONDS)
            continue

        if response.status_code == 200:
            try:
                payload = response.json()
            except ValueError as exc:
                logger.warning("Open-Meteo returned invalid JSON: %s", exc)
                return _unavailable()
            parsed = _parse_weather(payload)
            if parsed is None:
                logger.warning("Open-Meteo response is missing required weather fields")
                return _unavailable()
            return parsed

        if response.status_code in _RETRYABLE_STATUS_CODES:
            logger.warning(
                "Open-Meteo returned HTTP %s (attempt %d/%d)",
                response.status_code,
                attempt,
                OPEN_METEO_MAX_ATTEMPTS,
            )
            if attempt < OPEN_METEO_MAX_ATTEMPTS:
                await asyncio.sleep(OPEN_METEO_RETRY_DELAY_SECONDS)
            continue

        logger.warning("Open-Meteo returned HTTP %s", response.status_code)
        return _unavailable()

    logger.warning("Open-Meteo weather is unavailable after %d attempts", OPEN_METEO_MAX_ATTEMPTS)
    return _unavailable()


def _parse_weather(payload: object) -> WeatherSnapshot | None:
    if not isinstance(payload, dict):
        return None
    current = payload.get("current")
    if not isinstance(current, dict):
        return None

    values: dict[str, float] = {}
    for api_name, attr_name in _FIELD_MAP:
        raw = current.get(api_name)
        if isinstance(raw, bool) or not isinstance(raw, (int, float)):
            return None
        if not math.isfinite(raw):
            return None
        values[attr_name] = float(raw)

    raw_time = current.get("time")
    if not isinstance(raw_time, str) or not raw_time.strip():
        return None
    try:
        observed = datetime.fromisoformat(raw_time)
    except ValueError:
        return None

    timezone = ZoneInfo(settings.TIMEZONE)
    if observed.tzinfo is None:
        observed = observed.replace(tzinfo=timezone)
    else:
        observed = observed.astimezone(timezone)

    return WeatherSnapshot(
        temperature_c=values["temperature_c"],
        humidity_percent=values["humidity_percent"],
        wind_speed_kmh=values["wind_speed_kmh"],
        precipitation_mm=values["precipitation_mm"],
        observed_at=observed,
        status="available",
    )
