import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from fastapi.testclient import TestClient

from app.core.config import settings
from app.main import create_app
from app.services import dataset_service


class ObservationsEndpointTests(unittest.TestCase):
    def setUp(self):
        dataset_service._load_observations.cache_clear()
        self.addCleanup(dataset_service._load_observations.cache_clear)
        self._tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self._tmp.cleanup)
        self.dataset_path = Path(self._tmp.name) / "clean_daily_data.csv"
        patcher = patch.object(settings, "DATASET_PATH", str(self.dataset_path))
        patcher.start()
        self.addCleanup(patcher.stop)

    def _get(self, city: str = "lahore"):
        with patch("app.main.model_service.initialize_model_service"):
            with TestClient(create_app()) as client:
                return client.get(f"/cities/{city}/observations")

    def test_non_lahore_city_returns_404(self):
        response = self._get("karachi")

        self.assertEqual(response.status_code, 404)
        self.assertEqual(response.json(), {"detail": "City not found"})

    def test_missing_dataset_returns_503(self):
        response = self._get()

        self.assertEqual(response.status_code, 503)

    def test_empty_dataset_returns_503(self):
        self.dataset_path.write_text("", encoding="utf-8")

        response = self._get()

        self.assertEqual(response.status_code, 503)

    def test_observations_are_sorted_and_match_contract(self):
        self.dataset_path.write_text(
            "date,pm25_daily_avg\n"
            "2024-01-02,43.5\n"
            "2024-01-01,42.5\n",
            encoding="utf-8",
        )
        dataset_service._load_observations.cache_clear()

        response = self._get()

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.json(),
            {
                "city": "lahore",
                "points": [
                    {"date": "2024-01-01", "pm25_daily_avg": 42.5},
                    {"date": "2024-01-02", "pm25_daily_avg": 43.5},
                ],
            },
        )
