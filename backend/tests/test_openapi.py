import unittest

from app.main import create_app


class OpenAPIDocumentationTests(unittest.TestCase):
    def setUp(self):
        self.schema = create_app().openapi()
        self.paths = self.schema["paths"]

    def _operation(self, path: str):
        return self.paths[path]["get"]

    def test_all_contract_routes_are_documented_with_tags_and_summaries(self):
        expected = {
            "/health": ("system", "Health check"),
            "/cities": ("cities", "List available cities"),
            "/cities/{city}/observations": (
                "cities",
                "List daily PM2.5 observations",
            ),
            "/cities/{city}/forecast": (
                "cities",
                "Get latest observation and next-day forecast",
            ),
            "/compare": ("cities", "Compare cities"),
        }

        for path, (tag, summary) in expected.items():
            with self.subTest(path=path):
                operation = self._operation(path)
                self.assertEqual(operation["tags"], [tag])
                self.assertEqual(operation["summary"], summary)
                self.assertTrue(operation.get("description"))

    def test_top_level_tags_have_descriptions(self):
        tags = {tag["name"]: tag for tag in self.schema.get("tags", [])}

        self.assertEqual(set(tags), {"system", "cities"})
        self.assertTrue(tags["system"].get("description"))
        self.assertTrue(tags["cities"].get("description"))

    def test_observations_documents_not_found_and_dataset_unavailable(self):
        self._assert_error_response(
            "/cities/{city}/observations",
            "404",
            "City is not supported.",
        )
        self._assert_error_response(
            "/cities/{city}/observations",
            "503",
            "Historical dataset is unavailable.",
        )

    def test_forecast_documents_not_found_and_openaq_unavailable(self):
        self._assert_error_response(
            "/cities/{city}/forecast",
            "404",
            "City is not supported.",
        )
        self._assert_error_response(
            "/cities/{city}/forecast",
            "503",
            "Live OpenAQ observation is unavailable.",
        )

    def test_health_cities_and_compare_document_success_responses(self):
        for path in ("/health", "/cities", "/compare"):
            with self.subTest(path=path):
                responses = self._operation(path)["responses"]
                self.assertIn("200", responses)
                self.assertGreaterEqual(responses["200"]["description"], "")
                self.assertIn("application/json", responses["200"]["content"])

    def _assert_error_response(
        self,
        path: str,
        status_code: str,
        description: str,
    ):
        responses = self._operation(path)["responses"]
        self.assertIn(status_code, responses)
        self.assertEqual(responses[status_code]["description"], description)
        schema = responses[status_code]["content"]["application/json"]["schema"]
        self.assertIn("#/components/schemas/ErrorResponse", schema.get("$ref", ""))
        self.assertIn("ErrorResponse", self.schema["components"]["schemas"])
