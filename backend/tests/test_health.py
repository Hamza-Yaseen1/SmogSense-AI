import unittest
from unittest.mock import patch

from fastapi.testclient import TestClient

from app.main import create_app


class HealthEndpointTests(unittest.TestCase):
    def test_health_returns_exact_contract(self):
        with patch("app.main.model_service.initialize_model_service"):
            with TestClient(create_app()) as client:
                response = client.get("/health")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), {"status": "ok"})
