from datetime import date, datetime, timedelta, timezone
from unittest.mock import AsyncMock
from zoneinfo import ZoneInfo

import app.utils.timezone as timezone_utils
from app.services import openaq_service

PM25_UNIT = "µg/m³"


def test_to_local_uses_asia_karachi_offset_and_crosses_midnight():
    utc_value = datetime(2024, 12, 31, 20, 0, tzinfo=timezone.utc)

    local_value = timezone_utils.to_local(utc_value)

    assert local_value is not None
    assert local_value.isoformat() == "2025-01-01T01:00:00+05:00"
    assert local_value.date() == date(2025, 1, 1)


def test_get_current_time_uses_asia_karachi_timezone():
    now = timezone_utils.get_current_time()

    assert timezone_utils.get_timezone() == ZoneInfo("Asia/Karachi")
    assert now.tzinfo == ZoneInfo("Asia/Karachi")
    assert now.utcoffset() == timedelta(hours=5)


def test_get_current_date_uses_fixed_karachi_time(monkeypatch):
    fixed_local = datetime(2025, 1, 1, 1, 0, tzinfo=ZoneInfo("Asia/Karachi"))
    monkeypatch.setattr(timezone_utils, "get_current_time", lambda: fixed_local)

    assert timezone_utils.get_current_date() == date(2025, 1, 1)


def test_forecast_uses_karachi_local_date_across_midnight(
    client_factory,
    write_dataset,
    make_test_model,
    monkeypatch,
):
    fixed_local = datetime(2025, 1, 1, 1, 0, tzinfo=ZoneInfo("Asia/Karachi"))
    write_dataset(
        "date,pm25_daily_avg\n"
        "2024-12-30,40.0\n"
        "2024-12-31,50.0\n"
    )
    make_test_model()
    monkeypatch.setattr(timezone_utils, "get_current_time", lambda: fixed_local)
    observation = openaq_service.LatestObservation(
        pm25=55.0,
        observed_at=fixed_local.astimezone(timezone.utc),
        unit=PM25_UNIT,
    )
    monkeypatch.setattr(
        openaq_service,
        "get_latest_observation",
        AsyncMock(return_value=observation),
    )

    with client_factory() as client:
        response = client.get("/cities/lahore/forecast")

    assert response.status_code == 200
    body = response.json()
    assert body["forecast"] == {
        "forecast_date": "2025-01-01",
        "predicted_pm25": 100.0,
        "unit": PM25_UNIT,
        "based_on_date": "2024-12-31",
        "model_name": "Test Linear Regression",
        "model_mae": 8.5,
    }
    assert body["latest_observation"]["observed_at"] == "2025-01-01T01:00:00+05:00"
