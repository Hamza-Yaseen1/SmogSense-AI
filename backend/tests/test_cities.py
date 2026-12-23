import unittest
from unittest.mock import patch

from fastapi.testclient import TestClient

from app.main import create_app


class CitiesEndpointTests(unittest.TestCase):
    def test_cities_returns_lahore_only_with_exact_contract(self):
        with patch("app.main.model_service.initialize_model_service"):
            with TestClient(create_app()) as client:
                response = client.get("/cities")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.json(),
            {
                "cities": [
                    {
                        "id": "lahore",
                        "name": "Lahore",
                        "station_name": "Model Town Lahore",
                        "source_name": "OpenAQ",
                    }
                ]
            },
        )

    def test_compare_returns_single_city_message(self):
        with patch("app.main.model_service.initialize_model_service"):
            with TestClient(create_app()) as client:
                response = client.get("/compare")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.json(),
            {"message": "Only one city available"},
        )
