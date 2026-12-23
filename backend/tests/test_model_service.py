import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

import joblib
from fastapi.testclient import TestClient
from sklearn.linear_model import LinearRegression

from app.main import create_app
from app.services.model_service import ModelService, ModelUnavailableError


class ModelServiceTests(unittest.TestCase):
    def test_missing_model_files_leave_model_unloaded(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            service = ModelService(
                root / "missing.joblib",
                root / "missing.json",
            )

            service.load()

            self.assertFalse(service.model_loaded)
            self.assertIsNone(service.model)
            self.assertIsNone(service.metadata.selected_model_name)
            self.assertIsNone(service.metadata.selected_model_mae)
            self.assertIsNone(service.metadata.baseline_mae)
            self.assertIsNone(service.metadata.features)
            with self.assertRaises(ModelUnavailableError):
                service.predict([[1.0]])

    def test_loads_model_and_metadata_from_configured_paths_once(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            model_path = root / "model.joblib"
            info_path = root / "model_info.json"
            estimator = LinearRegression().fit([[0.0], [1.0]], [0.0, 2.0])
            joblib.dump(estimator, model_path)
            info_path.write_text(
                json.dumps(
                    {
                        "selected_model_name": "Test Linear Regression",
                        "selected_model_mae": 1.25,
                        "baseline_mae": 2.5,
                        "features": ["pm25_lag_1", "month"],
                    }
                ),
                encoding="utf-8",
            )

            service = ModelService(model_path, info_path)
            service.load()

            self.assertTrue(service.model_loaded)
            self.assertIsNotNone(service.model)
            self.assertEqual(
                service.metadata.selected_model_name,
                "Test Linear Regression",
            )
            self.assertEqual(service.metadata.selected_model_mae, 1.25)
            self.assertEqual(service.metadata.baseline_mae, 2.5)
            self.assertEqual(
                service.metadata.features,
                ["pm25_lag_1", "month"],
            )
            self.assertEqual(
                service.metadata.model_name,
                "Test Linear Regression",
            )
            self.assertEqual(service.metadata.model_mae, 1.25)
            prediction = service.predict([[3.0]])
            self.assertAlmostEqual(float(prediction[0]), 6.0)

            first_model = service.model
            service.load()
            self.assertIs(service.model, first_model)

    def test_missing_metadata_file_keeps_fields_unavailable(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            model_path = root / "model.joblib"
            estimator = LinearRegression().fit([[0.0], [1.0]], [0.0, 2.0])
            joblib.dump(estimator, model_path)

            service = ModelService(model_path, root / "missing.json")
            service.load()

            self.assertTrue(service.model_loaded)
            self.assertIsNone(service.metadata.selected_model_name)
            self.assertIsNone(service.metadata.selected_model_mae)
            self.assertIsNone(service.metadata.baseline_mae)
            self.assertIsNone(service.metadata.features)

    def test_partial_metadata_keeps_missing_fields_null(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            model_path = root / "model.joblib"
            info_path = root / "model_info.json"
            estimator = LinearRegression().fit([[0.0], [1.0]], [0.0, 2.0])
            joblib.dump(estimator, model_path)
            info_path.write_text(
                json.dumps({"selected_model_name": "Partial Model"}),
                encoding="utf-8",
            )

            service = ModelService(model_path, info_path)
            service.load()

            self.assertTrue(service.model_loaded)
            self.assertEqual(
                service.metadata.selected_model_name,
                "Partial Model",
            )
            self.assertIsNone(service.metadata.selected_model_mae)
            self.assertIsNone(service.metadata.baseline_mae)
            self.assertIsNone(service.metadata.features)


class StartupModelLoadingTests(unittest.TestCase):
    def test_application_startup_initializes_model_once(self):
        with patch(
            "app.main.model_service.initialize_model_service"
        ) as initialize:
            app = create_app()
            with TestClient(app) as client:
                response = client.get("/health")

        self.assertEqual(response.status_code, 200)
        initialize.assert_called_once_with()
