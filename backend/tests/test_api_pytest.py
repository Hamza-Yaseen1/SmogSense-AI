from datetime import datetime, timedelta, timezone
from unittest.mock import AsyncMock

import pytest

from app.core.constants import CITY_ID, CITY_NAME, SOURCE_NAME, STATION_NAME
from app.services import openaq_service
from app.utils.timezone import get_current_date

PM25_UNIT = "µg/m³"


def _mock_observation(monkeypatch, observed_at):
    observation = openaq_service.LatestObservation(
        pm25=42.5,
        observed_at=observed_at,
        unit=PM25_UNIT,
    )
    mock = AsyncMock(return_value=observation)
    monkeypatch.setattr(openaq_service, "get_latest_observation", mock)
    return mock


def test_health_returns_ok(client):
    response = client.get("/health")

    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_cities_returns_lahore_contract(client):
    response = client.get("/cities")

    assert response.status_code == 200
    assert response.json() == {
        "cities": [
            {
                "id": CITY_ID,
                "name": CITY_NAME,
                "station_name": STATION_NAME,
                "source_name": SOURCE_NAME,
            }
        ]
    }


def test_compare_returns_single_city_placeholder(client):
    response = client.get("/compare")

    assert response.status_code == 200
    assert response.json() == {"message": "Only one city available"}


def test_observations_returns_sorted_lahore_points(client, write_dataset):
    write_dataset(
        "date,pm25_daily_avg\n"
        "2024-01-02,44.0\n"
        "2024-01-01,42.5\n"
    )

    response = client.get("/cities/lahore/observations")

    assert response.status_code == 200
    assert response.json() == {
        "city": "lahore",
        "points": [
            {"date": "2024-01-01", "pm25_daily_avg": 42.5},
            {"date": "2024-01-02", "pm25_daily_avg": 44.0},
        ],
    }


@pytest.mark.parametrize(
    "path",
    [
        "/cities/karachi/observations",
        "/cities/karachi/forecast",
    ],
)
def test_unknown_city_returns_404(client, path):
    response = client.get(path)

    assert response.status_code == 404
    assert response.json() == {"detail": "City not found"}


def test_observations_missing_csv_returns_503(client):
    response = client.get("/cities/lahore/observations")

    assert response.status_code == 503
    assert "detail" in response.json()


@pytest.mark.parametrize(
    "content",
    [
        "wrong,columns\n2024-01-01,42.5\n",
        "date,pm25_daily_avg\nnot-a-date,42.5\n",
        "date,pm25_daily_avg\nnot-a-number,42.5\n",
        'date,pm25_daily_avg\n"unterminated,42.5\n',
        (
            "date,pm25_daily_avg\n"
            "2024-01-01T00:00:00+05:00,42.5\n"
            "2024-01-02T00:00:00+00:00,43.5\n"
        ),
    ],
    ids=[
        "missing-columns",
        "invalid-date",
        "invalid-pm25",
        "malformed-row",
        "mixed-timezones",
    ],
)
def test_observations_invalid_csv_returns_503(client, write_dataset, content):
    write_dataset(content)

    response = client.get("/cities/lahore/observations")

    assert response.status_code == 503
    assert "detail" in response.json()


def test_forecast_missing_model_returns_null_forecast(
    client,
    write_dataset,
    monkeypatch,
):
    today = get_current_date()
    yesterday = today - timedelta(days=1)
    two_days_ago = today - timedelta(days=2)
    write_dataset(
        "date,pm25_daily_avg\n"
        f"{two_days_ago.isoformat()},40.0\n"
        f"{yesterday.isoformat()},50.0\n"
    )
    _mock_observation(monkeypatch, datetime.now(timezone.utc) - timedelta(hours=2))

    response = client.get("/cities/lahore/forecast")

    assert response.status_code == 200
    body = response.json()
    assert body["forecast"] == {
        "forecast_date": None,
        "predicted_pm25": None,
        "unit": PM25_UNIT,
        "based_on_date": yesterday.isoformat(),
        "model_name": None,
        "model_mae": None,
    }
    assert body["model_info"] == {
        "selected_model_name": None,
        "selected_model_mae": None,
        "baseline_mae": None,
        "model_loaded": False,
    }


def test_forecast_missing_dataset_returns_null_forecast_with_model_info(
    client_factory,
    make_test_model,
    monkeypatch,
):
    make_test_model()
    _mock_observation(monkeypatch, datetime.now(timezone.utc) - timedelta(hours=2))

    with client_factory() as client:
        response = client.get("/cities/lahore/forecast")

    assert response.status_code == 200
    body = response.json()
    assert body["forecast"] == {
        "forecast_date": None,
        "predicted_pm25": None,
        "unit": PM25_UNIT,
        "based_on_date": None,
        "model_name": "Test Linear Regression",
        "model_mae": 8.5,
    }
    assert body["model_info"] == {
        "selected_model_name": "Test Linear Regression",
        "selected_model_mae": 8.5,
        "baseline_mae": None,
        "model_loaded": True,
    }


def test_forecast_invalid_dataset_returns_null_forecast(
    client_factory,
    write_dataset,
    make_test_model,
    monkeypatch,
):
    write_dataset("wrong,columns\n2024-01-01,42.5\n")
    make_test_model()
    _mock_observation(monkeypatch, datetime.now(timezone.utc) - timedelta(hours=2))

    with client_factory() as client:
        response = client.get("/cities/lahore/forecast")

    assert response.status_code == 200
    body = response.json()
    assert body["forecast"]["based_on_date"] is None
    assert body["forecast"]["forecast_date"] is None
    assert body["forecast"]["predicted_pm25"] is None
    assert body["model_info"]["model_loaded"] is True


def test_forecast_uses_test_model_fixture_for_prediction(
    client_factory,
    write_recent_dataset,
    make_test_model,
    monkeypatch,
):
    today = get_current_date()
    yesterday = today - timedelta(days=1)
    write_recent_dataset()
    make_test_model()
    _mock_observation(monkeypatch, datetime.now(timezone.utc) - timedelta(hours=2))

    with client_factory() as client:
        response = client.get("/cities/lahore/forecast")

    assert response.status_code == 200
    body = response.json()
    assert body["latest_observation"]["pm25"] == 42.5
    assert body["latest_observation"]["unit"] == PM25_UNIT
    assert body["latest_observation"]["freshness_status"] == "fresh"
    assert body["latest_observation"]["station_name"] == STATION_NAME
    assert body["latest_observation"]["source_name"] == SOURCE_NAME
    assert body["latest_observation"]["observed_at"].endswith("+05:00")
    assert body["forecast"] == {
        "forecast_date": today.isoformat(),
        "predicted_pm25": 100.0,
        "unit": PM25_UNIT,
        "based_on_date": yesterday.isoformat(),
        "model_name": "Test Linear Regression",
        "model_mae": 8.5,
    }
    assert body["model_info"] == {
        "selected_model_name": "Test Linear Regression",
        "selected_model_mae": 8.5,
        "baseline_mae": None,
        "model_loaded": True,
    }


@pytest.mark.parametrize(
    ("hours_ago", "expected_status"),
    [
        (2, "fresh"),
        (4, "delayed"),
        (None, "unavailable"),
        (-1, "unavailable"),
    ],
    ids=["fresh", "delayed", "missing-observation", "future-observation"],
)
def test_forecast_freshness_status(
    client,
    monkeypatch,
    hours_ago,
    expected_status,
):
    observed_at = (
        None
        if hours_ago is None
        else datetime.now(timezone.utc) - timedelta(hours=hours_ago)
    )
    _mock_observation(monkeypatch, observed_at)

    response = client.get("/cities/lahore/forecast")

    assert response.status_code == 200
    latest = response.json()["latest_observation"]
    assert latest["freshness_status"] == expected_status
    if hours_ago is None:
        assert latest["observed_at"] is None
    else:
        assert latest["observed_at"].endswith("+05:00")


def test_forecast_serializes_observed_at_in_karachi_offset(client, monkeypatch):
    observed_at = datetime(2024, 12, 31, 20, 0, tzinfo=timezone.utc)
    _mock_observation(monkeypatch, observed_at)

    response = client.get("/cities/lahore/forecast")

    assert response.status_code == 200
    latest = response.json()["latest_observation"]
    assert latest["observed_at"] == "2025-01-01T01:00:00+05:00"
