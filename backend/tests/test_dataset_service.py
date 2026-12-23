import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from fastapi.testclient import TestClient

from app.core.config import settings
from app.main import create_app
from app.services import dataset_service


class DatasetServiceTests(unittest.TestCase):
    def setUp(self):
        dataset_service._load_observations.cache_clear()

    def tearDown(self):
        dataset_service._load_observations.cache_clear()

    def _use_dataset(self, content: str) -> Path:
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        path = Path(tmp.name) / "clean_daily_data.csv"
        path.write_text(content, encoding="utf-8")
        patcher = patch.object(settings, "DATASET_PATH", str(path))
        patcher.start()
        self.addCleanup(patcher.stop)
        dataset_service._load_observations.cache_clear()
        return path

    def test_mixed_timezone_dates_raise_dataset_unavailable(self):
        self._use_dataset(
            "date,pm25_daily_avg\n"
            "2024-01-01T00:00:00+05:00,42.5\n"
            "2024-01-02T00:00:00+00:00,43.5\n"
        )

        with self.assertRaises(dataset_service.DatasetUnavailableError):
            dataset_service.get_observations()
        self.assertIsNone(dataset_service.get_latest_date())

    def test_non_finite_values_are_rejected(self):
        self._use_dataset(
            "date,pm25_daily_avg\n"
            "2024-01-01,42.5\n"
            "2024-01-02,inf\n"
            "2024-01-03,-inf\n"
            "2024-01-04,nan\n"
        )

        points = dataset_service.get_observations()

        self.assertEqual(len(points), 1)
        self.assertEqual(points[0].date.isoformat(), "2024-01-01")
        self.assertEqual(points[0].pm25_daily_avg, 42.5)

    def test_all_non_finite_values_make_dataset_unavailable(self):
        self._use_dataset(
            "date,pm25_daily_avg\n"
            "2024-01-01,inf\n"
            "2024-01-02,nan\n"
        )

        with self.assertRaises(dataset_service.DatasetUnavailableError):
            dataset_service.get_observations()
        self.assertIsNone(dataset_service.get_latest_date())

    def test_observations_route_returns_503_for_malformed_csv(self):
        self._use_dataset(
            "date,pm25_daily_avg\n"
            "2024-01-01T00:00:00+05:00,42.5\n"
            "2024-01-02T00:00:00+00:00,43.5\n"
        )
        app = create_app()

        with TestClient(app) as client:
            response = client.get("/cities/lahore/observations")

        self.assertEqual(response.status_code, 503)
