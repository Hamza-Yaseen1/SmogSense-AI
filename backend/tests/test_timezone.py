import unittest
from datetime import datetime, timedelta, timezone

from app.utils.timezone import freshness_status


class FreshnessStatusTests(unittest.TestCase):
    def test_future_timestamp_is_unavailable(self):
        reference = datetime(2024, 1, 2, 12, 0, tzinfo=timezone.utc)

        self.assertEqual(
            freshness_status(reference + timedelta(minutes=1), reference),
            "unavailable",
        )

    def test_recent_timestamp_is_fresh(self):
        reference = datetime(2024, 1, 2, 12, 0, tzinfo=timezone.utc)

        self.assertEqual(
            freshness_status(reference - timedelta(hours=3), reference),
            "fresh",
        )

    def test_older_timestamp_is_delayed(self):
        reference = datetime(2024, 1, 2, 12, 0, tzinfo=timezone.utc)

        self.assertEqual(
            freshness_status(reference - timedelta(hours=4), reference),
            "delayed",
        )

    def test_timestamp_older_than_24_hours_is_delayed(self):
        reference = datetime(2024, 1, 2, 12, 0, tzinfo=timezone.utc)

        self.assertEqual(
            freshness_status(reference - timedelta(hours=25), reference),
            "delayed",
        )

    def test_missing_timestamp_is_unavailable(self):
        self.assertEqual(freshness_status(None), "unavailable")
