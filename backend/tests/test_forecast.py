import json
import tempfile
import unittest
from datetime import date, datetime, timezone
from pathlib import Path
from unittest.mock import AsyncMock, patch

import joblib
from sklearn.linear_model import LinearRegression

from app.core.config import settings
from app.services import dataset_service, forecast_service, model_service, openaq_service
from app.services.model_service import ModelMetadata, ModelService


class RecordingModel:
    def __init__(self, prediction=55.5):
        self.prediction = prediction
        self.calls = []

    def predict(self, features):
        self.calls.append(features)
        return [self.prediction]


class RaisingModel:
    def predict(self, features):
        raise RuntimeError("prediction failed")


def _observation(pm25=42.5):
    return openaq_service.LatestObservation(
        pm25=pm25,
        observed_at=datetime(2024, 1, 3, 12, 0, tzinfo=timezone.utc),
        unit="µg/m³",
    )


class ForecastTestCase(unittest.IsolatedAsyncioTestCase):
    def setUp(self):
        self._tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self._tmp.cleanup)
        self.root = Path(self._tmp.name)
        self.dataset_path = self.root / "clean_daily_data.csv"
        self.dataset_path.write_text(
            "date,pm25_daily_avg\n",
            encoding="utf-8",
        )

        dataset_service._load_observations.cache_clear()
        self.addCleanup(dataset_service._load_observations.cache_clear)
        forecast_service.clear_daily_forecast_cache()
        self.addCleanup(forecast_service.clear_daily_forecast_cache)

        patcher = patch.object(settings, "DATASET_PATH", str(self.dataset_path))
        patcher.start()
        self.addCleanup(patcher.stop)

    def _write_dataset(self, rows):
        lines = ["date,pm25_daily_avg"]
        lines.extend(f"{day.isoformat()},{value}" for day, value in rows)
        self.dataset_path.write_text("\n".join(lines) + "\n", encoding="utf-8")
        dataset_service._load_observations.cache_clear()

    def _service(self, model, metadata):
        service = ModelService(
            self.root / "missing.joblib",
            self.root / "missing.json",
        )
        service.load()
        service._model = model
        service._metadata = metadata
        return service

    async def _call(
        self,
        service,
        today,
        observation=None,
    ):
        observation = observation or _observation()
        with (
            patch.object(
                forecast_service,
                "get_current_date",
                return_value=today,
            ),
            patch.object(
                openaq_service,
                "get_latest_observation",
                new=AsyncMock(return_value=observation),
            ),
            patch.object(
                model_service,
                "get_model_service",
                return_value=service,
            ),
        ):
            return await forecast_service.get_forecast()


class ForecastModelInfoTests(ForecastTestCase):
    async def test_forecast_reports_unloaded_model_without_files(self):
        self._write_dataset(
            [
                (date(2024, 1, 1), 40.0),
                (date(2024, 1, 2), 50.0),
            ]
        )
        service = ModelService(
            self.root / "missing.joblib",
            self.root / "missing.json",
        )
        service.load()

        response = await self._call(service, date(2024, 1, 3))

        self.assertFalse(response.model_info.model_loaded)
        self.assertIsNone(response.model_info.selected_model_name)
        self.assertIsNone(response.model_info.selected_model_mae)
        self.assertIsNone(response.model_info.baseline_mae)
        self.assertIsNone(response.forecast.model_name)
        self.assertIsNone(response.forecast.model_mae)
        self.assertIsNone(response.forecast.predicted_pm25)
        self.assertIsNone(response.forecast.forecast_date)
        self.assertEqual(response.forecast.based_on_date, date(2024, 1, 2))

    async def test_forecast_uses_loaded_model_metadata_without_reloading(self):
        self._write_dataset(
            [
                (date(2024, 1, 1), 40.0),
                (date(2024, 1, 2), 50.0),
            ]
        )
        model_path = self.root / "model.joblib"
        info_path = self.root / "model_info.json"
        estimator = LinearRegression().fit([[40.0], [50.0]], [80.0, 100.0])
        joblib.dump(estimator, model_path)
        info_path.write_text(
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
        service = ModelService(model_path, info_path)
        service.load()

        with (
            patch.object(
                forecast_service,
                "get_current_date",
                return_value=date(2024, 1, 3),
            ),
            patch.object(
                openaq_service,
                "get_latest_observation",
                new=AsyncMock(return_value=_observation()),
            ),
            patch.object(
                model_service,
                "get_model_service",
                return_value=service,
            ),
            patch.object(service, "load") as load_mock,
        ):
            response = await forecast_service.get_forecast()
            second_response = await forecast_service.get_forecast()

        self.assertTrue(response.model_info.model_loaded)
        self.assertEqual(
            response.model_info.selected_model_name,
            "Test Linear Regression",
        )
        self.assertEqual(response.model_info.selected_model_mae, 1.25)
        self.assertEqual(response.model_info.baseline_mae, 2.5)
        self.assertEqual(
            response.forecast.model_name,
            "Test Linear Regression",
        )
        self.assertEqual(response.forecast.model_mae, 1.25)
        self.assertEqual(response.forecast.based_on_date, date(2024, 1, 2))
        self.assertEqual(response.forecast.forecast_date, date(2024, 1, 3))
        self.assertAlmostEqual(response.forecast.predicted_pm25, 100.0)
        self.assertEqual(
            second_response.forecast.predicted_pm25,
            response.forecast.predicted_pm25,
        )
        load_mock.assert_not_called()

    async def test_forecast_based_on_date_is_null_for_malformed_dataset(self):
        self.dataset_path.write_text(
            "date,pm25_daily_avg\n"
            "2024-01-01T00:00:00+05:00,42.5\n"
            "2024-01-02T00:00:00+00:00,43.5\n",
            encoding="utf-8",
        )
        dataset_service._load_observations.cache_clear()
        service = ModelService(
            self.root / "missing.joblib",
            self.root / "missing.json",
        )
        service.load()

        response = await self._call(service, date(2024, 1, 3))

        self.assertIsNone(response.forecast.based_on_date)
        self.assertIsNone(response.forecast.forecast_date)
        self.assertIsNone(response.forecast.predicted_pm25)
        self.assertFalse(response.model_info.model_loaded)


class ForecastDailyBehaviorTests(ForecastTestCase):
    async def test_forecast_uses_latest_complete_historical_day(self):
        self._write_dataset(
            [
                (date(2024, 1, 1), 40.0),
                (date(2024, 1, 2), 50.0),
                (date(2024, 1, 3), 60.0),
                (date(2024, 1, 4), 70.0),
                (date(2024, 1, 5), 80.0),
            ]
        )
        model = RecordingModel(prediction=120.0)
        service = self._service(
            model,
            ModelMetadata(
                selected_model_name="Recording Model",
                selected_model_mae=1.0,
                baseline_mae=2.0,
                features=["pm25_lag_1"],
            ),
        )

        response = await self._call(service, date(2024, 1, 4))

        self.assertEqual(response.forecast.based_on_date, date(2024, 1, 3))
        self.assertEqual(response.forecast.forecast_date, date(2024, 1, 4))
        self.assertAlmostEqual(response.forecast.predicted_pm25, 120.0)
        self.assertAlmostEqual(float(model.calls[0].iloc[0, 0]), 60.0)

    async def test_forecast_is_fixed_for_local_day_while_observation_changes(self):
        self._write_dataset(
            [
                (date(2024, 1, 1), 40.0),
                (date(2024, 1, 2), 50.0),
            ]
        )
        model = RecordingModel(prediction=77.5)
        service = self._service(
            model,
            ModelMetadata(
                selected_model_name="Recording Model",
                features=["pm25_lag_1"],
            ),
        )
        observations = AsyncMock(
            side_effect=[_observation(42.5), _observation(99.5)]
        )

        with (
            patch.object(
                forecast_service,
                "get_current_date",
                return_value=date(2024, 1, 3),
            ),
            patch.object(
                openaq_service,
                "get_latest_observation",
                new=observations,
            ),
            patch.object(
                model_service,
                "get_model_service",
                return_value=service,
            ),
        ):
            first = await forecast_service.get_forecast()
            second = await forecast_service.get_forecast()

        self.assertAlmostEqual(first.latest_observation.pm25, 42.5)
        self.assertAlmostEqual(second.latest_observation.pm25, 99.5)
        self.assertAlmostEqual(first.forecast.predicted_pm25, 77.5)
        self.assertAlmostEqual(second.forecast.predicted_pm25, 77.5)
        self.assertEqual(
            first.forecast.forecast_date,
            second.forecast.forecast_date,
        )
        self.assertEqual(len(model.calls), 1)

    async def test_forecast_recomputes_on_next_local_day(self):
        self._write_dataset(
            [
                (date(2024, 1, 1), 10.0),
                (date(2024, 1, 2), 20.0),
                (date(2024, 1, 3), 30.0),
                (date(2024, 1, 4), 40.0),
            ]
        )
        model = RecordingModel(prediction=88.0)
        service = self._service(
            model,
            ModelMetadata(features=["pm25_lag_1"]),
        )

        first = await self._call(service, date(2024, 1, 4))
        second = await self._call(service, date(2024, 1, 5))

        self.assertEqual(first.forecast.based_on_date, date(2024, 1, 3))
        self.assertEqual(first.forecast.forecast_date, date(2024, 1, 4))
        self.assertEqual(second.forecast.based_on_date, date(2024, 1, 4))
        self.assertEqual(second.forecast.forecast_date, date(2024, 1, 5))
        self.assertAlmostEqual(float(model.calls[0].iloc[0, 0]), 30.0)
        self.assertAlmostEqual(float(model.calls[1].iloc[0, 0]), 40.0)

    async def test_missing_dataset_keeps_model_loaded_and_forecast_unavailable(self):
        self.dataset_path.unlink()
        model = RecordingModel(prediction=77.5)
        service = self._service(
            model,
            ModelMetadata(
                selected_model_name="Recording Model",
                selected_model_mae=1.0,
                baseline_mae=2.0,
                features=["pm25_lag_1"],
            ),
        )

        response = await self._call(service, date(2024, 1, 3))

        self.assertTrue(response.model_info.model_loaded)
        self.assertEqual(
            response.model_info.selected_model_name,
            "Recording Model",
        )
        self.assertIsNone(response.forecast.based_on_date)
        self.assertIsNone(response.forecast.forecast_date)
        self.assertIsNone(response.forecast.predicted_pm25)
        self.assertEqual(len(model.calls), 0)

    async def test_missing_feature_metadata_skips_prediction(self):
        self._write_dataset([(date(2024, 1, 2), 50.0)])
        model = RecordingModel(prediction=77.5)
        service = self._service(model, ModelMetadata(selected_model_name="Model"))

        response = await self._call(service, date(2024, 1, 3))

        self.assertTrue(response.model_info.model_loaded)
        self.assertEqual(response.forecast.based_on_date, date(2024, 1, 2))
        self.assertIsNone(response.forecast.forecast_date)
        self.assertIsNone(response.forecast.predicted_pm25)
        self.assertEqual(len(model.calls), 0)

    async def test_unsupported_feature_skips_prediction(self):
        self._write_dataset([(date(2024, 1, 2), 50.0)])
        model = RecordingModel(prediction=77.5)
        service = self._service(
            model,
            ModelMetadata(features=["unknown_feature"]),
        )

        response = await self._call(service, date(2024, 1, 3))

        self.assertTrue(response.model_info.model_loaded)
        self.assertEqual(response.forecast.based_on_date, date(2024, 1, 2))
        self.assertIsNone(response.forecast.forecast_date)
        self.assertIsNone(response.forecast.predicted_pm25)
        self.assertEqual(len(model.calls), 0)

    async def test_insufficient_history_skips_prediction(self):
        self._write_dataset([(date(2024, 1, 2), 50.0)])
        model = RecordingModel(prediction=77.5)
        service = self._service(
            model,
            ModelMetadata(features=["pm25_lag_5"]),
        )

        response = await self._call(service, date(2024, 1, 3))

        self.assertTrue(response.model_info.model_loaded)
        self.assertIsNone(response.forecast.forecast_date)
        self.assertIsNone(response.forecast.predicted_pm25)
        self.assertEqual(len(model.calls), 0)

    async def test_non_finite_prediction_is_unavailable(self):
        self._write_dataset([(date(2024, 1, 2), 50.0)])
        model = RecordingModel(prediction=float("nan"))
        service = self._service(
            model,
            ModelMetadata(features=["pm25_lag_1"]),
        )

        response = await self._call(service, date(2024, 1, 3))

        self.assertTrue(response.model_info.model_loaded)
        self.assertIsNone(response.forecast.forecast_date)
        self.assertIsNone(response.forecast.predicted_pm25)

    async def test_prediction_error_is_unavailable(self):
        self._write_dataset([(date(2024, 1, 2), 50.0)])
        service = self._service(
            RaisingModel(),
            ModelMetadata(features=["pm25_lag_1"]),
        )

        response = await self._call(service, date(2024, 1, 3))

        self.assertTrue(response.model_info.model_loaded)
        self.assertEqual(response.forecast.based_on_date, date(2024, 1, 2))
        self.assertIsNone(response.forecast.forecast_date)
        self.assertIsNone(response.forecast.predicted_pm25)

    async def test_feature_construction_uses_reference_and_forecast_date(self):
        self._write_dataset(
            [
                (date(2024, 1, 1), 10.0),
                (date(2024, 1, 2), 20.0),
                (date(2024, 1, 3), 30.0),
            ]
        )
        features = [
            "pm25_lag_1",
            "pm25_lag_2",
            "pm25_lag_3",
            "pm25_rolling_mean_3",
            "month",
            "day",
            "day_of_week",
            "day_of_year",
        ]
        model = RecordingModel(prediction=42.0)
        service = self._service(model, ModelMetadata(features=features))

        response = await self._call(service, date(2024, 1, 4))

        self.assertAlmostEqual(response.forecast.predicted_pm25, 42.0)
        self.assertEqual(response.forecast.based_on_date, date(2024, 1, 3))
        self.assertEqual(response.forecast.forecast_date, date(2024, 1, 4))
        frame = model.calls[0]
        self.assertEqual(list(frame.columns), features)
        row = frame.iloc[0]
        self.assertAlmostEqual(float(row["pm25_lag_1"]), 30.0)
        self.assertAlmostEqual(float(row["pm25_lag_2"]), 20.0)
        self.assertAlmostEqual(float(row["pm25_lag_3"]), 10.0)
        self.assertAlmostEqual(float(row["pm25_rolling_mean_3"]), 20.0)
        self.assertEqual(int(row["month"]), 1)
        self.assertEqual(int(row["day"]), 4)
        self.assertEqual(int(row["day_of_week"]), 3)
        self.assertEqual(int(row["day_of_year"]), 4)
