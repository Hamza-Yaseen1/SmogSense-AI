import asyncio
import logging
import time
from dataclasses import dataclass
from datetime import datetime, timezone

import httpx

from app.core.config import settings

logger = logging.getLogger(__name__)

OPENAQ_BASE_URL = "https://api.openaq.org/v3"
OPENAQ_TIMEOUT_SECONDS = 10.0
OPENAQ_MAX_ATTEMPTS = 2
OPENAQ_RETRY_DELAY_SECONDS = 1.0
OPENAQ_CACHE_TTL_SECONDS = 60.0
PM25_UNIT = "µg/m³"
_PLACEHOLDER_API_KEYS = {"your_key_here", "changeme", "replace_me"}


class OpenAQUnavailableError(RuntimeError):
    """Raised when a live OpenAQ observation cannot be fetched."""


@dataclass(frozen=True)
class LatestObservation:
    pm25: float
    observed_at: datetime | None
    unit: str


_cached_observation: LatestObservation | None = None
_cached_at: float = 0.0


async def get_latest_observation() -> LatestObservation:
    global _cached_observation, _cached_at

    now = time.monotonic()
    if (
        _cached_observation is not None
        and now - _cached_at < OPENAQ_CACHE_TTL_SECONDS
    ):
        return _cached_observation

    observation = await _fetch_latest_observation()
    _cached_observation = observation
    _cached_at = now
    return observation


async def _fetch_latest_observation() -> LatestObservation:
    api_key = settings.OPENAQ_API_KEY.strip()
    if not api_key or api_key.lower() in _PLACEHOLDER_API_KEYS:
        raise OpenAQUnavailableError("OpenAQ API key is not configured")

    url = f"{OPENAQ_BASE_URL}/locations/{settings.OPENAQ_LOCATION_ID}/sensors"
    headers = {"X-API-Key": api_key}
    last_error: Exception | None = None

    async with httpx.AsyncClient(timeout=OPENAQ_TIMEOUT_SECONDS) as client:
        for attempt in range(1, OPENAQ_MAX_ATTEMPTS + 1):
            try:
                response = await client.get(url, headers=headers)
                if response.status_code == 200:
                    return _parse_sensors(response.json())
                message = f"OpenAQ returned HTTP {response.status_code}"
                if response.status_code not in (429, 500, 502, 503, 504):
                    logger.warning("%s", message)
                    raise OpenAQUnavailableError(
                        "Live observation is unavailable"
                    )
                last_error = OpenAQUnavailableError(message)
            except (httpx.HTTPError, ValueError) as exc:
                last_error = exc

            if attempt < OPENAQ_MAX_ATTEMPTS:
                await asyncio.sleep(OPENAQ_RETRY_DELAY_SECONDS)

    logger.warning("OpenAQ sensors request failed: %s", last_error)
    raise OpenAQUnavailableError("Live observation is unavailable") from last_error


def _parse_sensors(payload: object) -> LatestObservation:
    results = payload.get("results") if isinstance(payload, dict) else None
    if not isinstance(results, list):
        raise OpenAQUnavailableError("Live observation is unavailable")

    candidates: list[tuple[datetime | None, dict, dict]] = []
    for item in results:
        if not isinstance(item, dict):
            continue
        parameter = item.get("parameter")
        if not isinstance(parameter, dict):
            continue
        if str(parameter.get("name", "")).strip().lower() != "pm25":
            continue
        latest = item.get("latest")
        if not isinstance(latest, dict):
            continue
        value = latest.get("value")
        if isinstance(value, bool) or not isinstance(value, (int, float)):
            continue
        candidates.append(
            (_parse_timestamp(latest.get("datetime")), latest, parameter)
        )

    if not candidates:
        raise OpenAQUnavailableError("Live observation is unavailable")

    earliest = datetime.min.replace(tzinfo=timezone.utc)
    observed_at, latest, parameter = max(
        candidates,
        key=lambda candidate: candidate[0] or earliest,
    )

    return LatestObservation(
        pm25=float(latest["value"]),
        observed_at=observed_at,
        unit=str(parameter.get("units") or PM25_UNIT),
    )


def _parse_timestamp(payload: object) -> datetime | None:
    if not isinstance(payload, dict):
        return None

    for key in ("utc", "local"):
        raw = payload.get(key)
        if not isinstance(raw, str) or not raw.strip():
            continue
        try:
            parsed = datetime.fromisoformat(raw.strip().replace("Z", "+00:00"))
        except ValueError:
            continue
        if parsed.tzinfo is None:
            parsed = parsed.replace(tzinfo=timezone.utc)
        return parsed.astimezone(timezone.utc)

    return None
