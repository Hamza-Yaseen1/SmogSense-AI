import asyncio
from datetime import datetime, timezone

import httpx
import pytest

from app.services import openaq_service

PM25_UNIT = "µg/m³"
SUCCESS_PAYLOAD = {
    "results": [
        {
            "parameter": {"name": "pm25", "units": PM25_UNIT},
            "latest": {
                "value": 42.5,
                "datetime": {"utc": "2024-01-02T10:00:00Z"},
            },
        },
        {
            "parameter": {"name": "no2", "units": "ppm"},
            "latest": {
                "value": 99.0,
                "datetime": {"utc": "2024-01-03T10:00:00Z"},
            },
        },
        {
            "parameter": {"name": "pm25", "units": PM25_UNIT},
            "latest": {
                "value": 30.0,
                "datetime": {"utc": "2024-01-01T10:00:00Z"},
            },
        },
    ]
}


def test_get_latest_observation_parses_pm25_with_mocked_httpx_and_caches(
    fake_openaq_http,
    fake_response,
):
    fake_client = fake_openaq_http([fake_response(200, SUCCESS_PAYLOAD)])

    first = asyncio.run(openaq_service.get_latest_observation())
    second = asyncio.run(openaq_service.get_latest_observation())

    assert first == second
    assert first.pm25 == 42.5
    assert first.unit == PM25_UNIT
    assert first.observed_at == datetime(2024, 1, 2, 10, 0, tzinfo=timezone.utc)
    assert len(fake_client.calls) == 1
    assert fake_client.calls[0] == {
        "url": "https://api.openaq.org/v3/locations/999999/sensors",
        "headers": {"X-API-Key": "test-api-key"},
    }
    assert fake_client.client_kwargs == [{"timeout": openaq_service.OPENAQ_TIMEOUT_SECONDS}]


def test_fetch_latest_observation_retries_http_500_and_raises(
    fake_openaq_http,
    fake_response,
    record_retry_sleeps,
):
    fake_client = fake_openaq_http(
        [
            fake_response(500, {"detail": "server error"}),
            fake_response(500, {"detail": "server error"}),
        ]
    )

    with pytest.raises(
        openaq_service.OpenAQUnavailableError,
        match="Live observation is unavailable",
    ):
        asyncio.run(openaq_service._fetch_latest_observation())

    assert len(fake_client.calls) == 2
    assert record_retry_sleeps == [openaq_service.OPENAQ_RETRY_DELAY_SECONDS]


def test_fetch_latest_observation_does_not_retry_non_retryable_http_error(
    fake_openaq_http,
    fake_response,
    record_retry_sleeps,
):
    fake_client = fake_openaq_http([fake_response(401, {"detail": "unauthorized"})])

    with pytest.raises(
        openaq_service.OpenAQUnavailableError,
        match="Live observation is unavailable",
    ):
        asyncio.run(openaq_service._fetch_latest_observation())

    assert len(fake_client.calls) == 1
    assert record_retry_sleeps == []


def test_forecast_endpoint_uses_mocked_httpx_success(
    client,
    fake_openaq_http,
    fake_response,
):
    fake_client = fake_openaq_http([fake_response(200, SUCCESS_PAYLOAD)])

    response = client.get("/cities/lahore/forecast")

    assert response.status_code == 200
    body = response.json()
    assert body["latest_observation"]["pm25"] == 42.5
    assert body["latest_observation"]["unit"] == PM25_UNIT
    assert body["latest_observation"]["observed_at"] == "2024-01-02T15:00:00+05:00"
    assert body["model_info"]["model_loaded"] is False
    assert len(fake_client.calls) == 1


def test_forecast_endpoint_returns_503_after_mocked_httpx_timeout(
    client,
    fake_openaq_http,
    record_retry_sleeps,
):
    fake_client = fake_openaq_http(
        [
            httpx.ReadTimeout("timed out"),
            httpx.ReadTimeout("timed out"),
        ]
    )

    response = client.get("/cities/lahore/forecast")

    assert response.status_code == 503
    assert response.json() == {"detail": "Live observation is unavailable"}
    assert len(fake_client.calls) == 2
    assert record_retry_sleeps == [openaq_service.OPENAQ_RETRY_DELAY_SECONDS]
