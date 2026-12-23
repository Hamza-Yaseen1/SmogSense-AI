import json
from datetime import timedelta

import httpx
import joblib
import pandas as pd
import pytest
from fastapi.testclient import TestClient
from sklearn.linear_model import LinearRegression

from app.core.config import settings
from app.main import create_app
from app.services import dataset_service, forecast_service, openaq_service
from app.utils.timezone import get_current_date


def _clear_service_caches() -> None:
    dataset_service._load_observations.cache_clear()
    forecast_service.clear_daily_forecast_cache()
    openaq_service._cached_observation = None
    openaq_service._cached_at = 0.0


class FakeResponse:
    def __init__(self, status_code: int, payload=None):
        self.status_code = status_code
        self._payload = payload

    def json(self):
        return self._payload


class FakeAsyncClient:
    def __init__(self, responses):
        self.responses = list(responses)
        self.calls = []
        self.client_kwargs = []

    async def __aenter__(self):
        return self

    async def __aexit__(self, *_args):
        return False

    async def get(self, url: str, headers=None):
        self.calls.append({"url": url, "headers": headers})
        if not self.responses:
            raise AssertionError("Unexpected extra mocked OpenAQ request")
        outcome = self.responses.pop(0)
        if isinstance(outcome, Exception):
            raise outcome
        return outcome


@pytest.fixture(autouse=True)
def reset_service_caches():
    _clear_service_caches()
    yield
    _clear_service_caches()


@pytest.fixture(autouse=True)
def block_real_network(monkeypatch):
    def blocked_async_client(*_args, **_kwargs):
        raise AssertionError("Unexpected real HTTPX AsyncClient call during tests")

    monkeypatch.setattr(httpx, "AsyncClient", blocked_async_client)


@pytest.fixture
def backend_paths(tmp_path, monkeypatch):
    paths = {
        "dataset": tmp_path / "clean_daily_data.csv",
        "model": tmp_path / "model.joblib",
        "model_info": tmp_path / "model_info.json",
    }
    monkeypatch.setattr(settings, "DATASET_PATH", str(paths["dataset"]))
    monkeypatch.setattr(settings, "MODEL_PATH", str(paths["model"]))
    monkeypatch.setattr(settings, "MODEL_INFO_PATH", str(paths["model_info"]))
    return paths


@pytest.fixture
def write_dataset(backend_paths):
    def write(content: str):
        backend_paths["dataset"].write_text(content, encoding="utf-8")
        dataset_service._load_observations.cache_clear()

    return write


@pytest.fixture
def write_recent_dataset(write_dataset):
    def write(yesterday_value: float = 50.0, two_days_value: float = 40.0):
        today = get_current_date()
        yesterday = today - timedelta(days=1)
        two_days_ago = today - timedelta(days=2)
        write_dataset(
            "date,pm25_daily_avg\n"
            f"{two_days_ago.isoformat()},{two_days_value}\n"
            f"{yesterday.isoformat()},{yesterday_value}\n"
        )

    return write


@pytest.fixture
def make_test_model(backend_paths):
    def create() -> None:
        features = pd.DataFrame({"pm25_lag_1": [40.0, 50.0]})
        model = LinearRegression().fit(features, [80.0, 100.0])
        joblib.dump(model, backend_paths["model"])
        backend_paths["model_info"].write_text(
            json.dumps(
                {
                    "selected_model_name": "Test Linear Regression",
                    "selected_model_mae": 8.5,
                    "baseline_mae": None,
                    "features": ["pm25_lag_1"],
                }
            ),
            encoding="utf-8",
        )

    return create


@pytest.fixture
def fake_response():
    return FakeResponse


@pytest.fixture
def fake_openaq_http(monkeypatch):
    def install(responses):
        fake_client = FakeAsyncClient(responses)

        def factory(*_args, **kwargs):
            fake_client.client_kwargs.append(kwargs)
            return fake_client

        monkeypatch.setattr(openaq_service.httpx, "AsyncClient", factory)
        monkeypatch.setattr(settings, "OPENAQ_API_KEY", "test-api-key")
        monkeypatch.setattr(settings, "OPENAQ_LOCATION_ID", 999999)
        return fake_client

    return install


@pytest.fixture
def record_retry_sleeps(monkeypatch):
    sleeps = []

    class AsyncioStub:
        async def sleep(self, seconds: float) -> None:
            sleeps.append(seconds)

    monkeypatch.setattr(openaq_service, "asyncio", AsyncioStub())
    return sleeps


@pytest.fixture
def client_factory(backend_paths):
    def create():
        return TestClient(create_app())

    return create


@pytest.fixture
def client(backend_paths):
    with TestClient(create_app()) as test_client:
        yield test_client
