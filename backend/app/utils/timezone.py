from datetime import date, datetime, timedelta, timezone as dt_timezone
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

from app.core.config import settings

try:
    TIMEZONE = ZoneInfo(settings.TIMEZONE)
except ZoneInfoNotFoundError as exc:
    raise ValueError(f"Invalid TIMEZONE setting: {settings.TIMEZONE!r}") from exc


def get_current_time() -> datetime:
    return datetime.now(TIMEZONE)


def get_current_date() -> date:
    return get_current_time().date()


def get_timezone() -> ZoneInfo:
    return TIMEZONE


def to_local(value: datetime | None) -> datetime | None:
    if value is None:
        return None
    if value.tzinfo is None:
        value = value.replace(tzinfo=dt_timezone.utc)
    return value.astimezone(TIMEZONE)


def freshness_status(
    observed_at: datetime | None,
    now: datetime | None = None,
) -> str:
    if observed_at is None:
        return "unavailable"

    if observed_at.tzinfo is None:
        observed_at = observed_at.replace(tzinfo=dt_timezone.utc)

    reference = now or datetime.now(dt_timezone.utc)
    if reference.tzinfo is None:
        reference = reference.replace(tzinfo=dt_timezone.utc)

    age = reference - observed_at
    if age < timedelta(0):
        return "unavailable"
    if age <= timedelta(hours=3):
        return "fresh"
    return "delayed"
