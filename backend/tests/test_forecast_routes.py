import json
import tempfile
import unittest
from datetime import timedelta
from pathlib import Path
from unittest.mock import AsyncMock, patch

import joblib
from fastapi.testclient import TestClient
from sklearn.linear_model import LinearRegression

from app.core.config import settings
from app.main import create_app
from app.services import dataset_service, forecast_service, openaq_service
from app.utils.timezone import get_current_date


class ForecastEndpointTests(unittest.TestCase):
    def setUp(self):
        self._tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self._tmp.cleanup)
        self.root = Path(self._tmp.name)
        self.dataset_path = self.root / "clean_daily_data.csv"
        self.model_path = self.root / "model.joblib"
        self.model_info_path = self.root / "model_info.json"

        dataset_service._load_observations.cache_clear()
        self.addCleanup(dataset_service._load_observations.cache_clear)
        forecast_service.clear_daily_forecast_cache()
        self.addCleanup(forecast_service.clear_daily_forecast_cache)

        for setting, value in (
            ("DATASET_PATH", str(self.dataset_path)),
            ("MODEL_PATH", str(self.model_path)),
            ("MODEL_INFO_PATH", str(self.model_info_path)),
        ):
            patcher = patch.object(settings, setting, value)
            patcher.start()
            self.addCleanup(patcher.stop)

    def _write_loaded_model(self):
        estimator = LinearRegression().fit([[40.0], [50.0]], [80.0, 100.0])
        joblib.dump(estimator, self.model_path)
        self.model_info_path.write_text(
            json.dumps(
                {
                    "selected_model_name": "Test Linear Regression",
                    "selected_model_mae": 1.25,
                    "baseline_mae": 2.5,
                    "features": ["pm25_lag_1"],
                }
            ),
            encoding="utf-8",
        )

    def _write_recent_history(self):
        today = get_current_date()
        rows = "\n".join(
            f"{(today - timedelta(days=offset)).isoformat()},{value}"
            for offset, value in ((2, 40.0), (1, 50.0))
        )
        self.dataset_path.write_text(
            f"date,pm25_daily_avg\n{rows}\n",
            encoding="utf-8",
        )

    def _get(self, city: str = "lahore"):
        with TestClient(create_app()) as client:
            return client.get(f"/cities/{city}/forecast")

    def test_non_lahore_city_returns_404(self):
        response = self._get("karachi")

        self.assertEqual(response.status_code, 404)
        self.assertEqual(response.json(), {"detail": "City not found"})

    def test_openaq_failure_returns_503(self):
        with patch.object(
            openaq_service,
            "get_latest_observation",
            new=AsyncMock(
                side_effect=openaq_service.OpenAQUnavailableError(
                    "Live observation is unavailable"
                )
            ),
        ):
            response = self._get()

        self.assertEqual(response.status_code, 503)
        self.assertEqual(
            response.json(),
            {"detail": "Live observation is unavailable"},
        )

    def test_missing_dataset_and_model_returns_200_with_nullable_fields(self):
        observation = openaq_service.LatestObservation(
            pm25=42.5,
            observed_at=None,
            unit="µg/m³",
        )
        with patch.object(
            openaq_service,
            "get_latest_observation",
            new=AsyncMock(return_value=observation),
        ):
            response = self._get()

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.json(),
            {
                "latest_observation": {
                    "pm25": 42.5,
                    "unit": "µg/m³",
                    "observed_at": None,
                    "freshness_status": "unavailable",
                    "station_name": "Model Town Lahore",
                    "source_name": "OpenAQ",
                },
                "forecast": {
                    "forecast_date": None,
                    "predicted_pm25": None,
                    "unit": "µg/m³",
                    "based_on_date": None,
                    "model_name": None,
                    "model_mae": None,
                },
                "model_info": {
                    "selected_model_name": None,
                    "selected_model_mae": None,
                    "baseline_mae": None,
                    "model_loaded": False,
                },
            },
        )

    def test_loaded_model_returns_prediction_from_daily_forecast(self):
        self._write_recent_history()
        self._write_loaded_model()
        today = get_current_date()
        observation = openaq_service.LatestObservation(
            pm25=42.5,
            observed_at=None,
            unit="µg/m³",
        )

        with patch.object(
            openaq_service,
            "get_latest_observation",
            new=AsyncMock(return_value=observation),
        ):
            with TestClient(create_app()) as client:
                response = client.get("/cities/lahore/forecast")

        self.assertEqual(response.status_code, 200)
        payload = response.json()
        self.assertEqual(
            payload["forecast"],
            {
                "forecast_date": today.isoformat(),
                "predicted_pm25": 100.0,
                "unit": "µg/m³",
                "based_on_date": (today - timedelta(days=1)).isoformat(),
                "model_name": "Test Linear Regression",
                "model_mae": 1.25,
            },
        )
        self.assertEqual(
            payload["model_info"],
            {
                "selected_model_name": "Test Linear Regression",
                "selected_model_mae": 1.25,
                "baseline_mae": 2.5,
                "model_loaded": True,
            },
        )
