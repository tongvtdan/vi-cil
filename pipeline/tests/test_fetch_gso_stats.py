import importlib.util
from pathlib import Path
import unittest
from unittest.mock import Mock, call, patch

import requests


spec = importlib.util.spec_from_file_location(
    "fetch_gso_stats", Path(__file__).resolve().parents[1] / "02c_fetch_gso_stats.py"
)
gso = importlib.util.module_from_spec(spec)
spec.loader.exec_module(gso)


def response(payload):
    return Mock(json=Mock(return_value=payload))


VALID_REVISION = {
    "query": {"pages": {"1": {"revisions": [{"slots": {"main": {"*": "wikitext"}}}]}}}
}


class FetchWikitextTests(unittest.TestCase):
    def test_transient_api_errors_retry_with_delay(self):
        for code in ("ratelimited", "maxlag", "readonly", "internal_api_error_DBConnectionError"):
            with self.subTest(code=code), patch.object(
                gso.requests, "get",
                side_effect=[response({"error": {"code": code}}), response(VALID_REVISION)],
            ) as get, patch.object(gso.time, "sleep") as sleep:
                self.assertEqual(gso.fetch_wikitext("https://example.test/api", "Title"), "wikitext")
                self.assertEqual(get.call_count, 2)
                sleep.assert_called_once_with(1.5)

    def test_transient_api_errors_exhaust_retry_budget(self):
        with patch.object(
            gso.requests, "get", return_value=response({"error": {"code": "ratelimited"}})
        ) as get, patch.object(gso.time, "sleep") as sleep:
            with self.assertRaisesRegex(RuntimeError, "MediaWiki API error ratelimited"):
                gso.fetch_wikitext("https://example.test/api", "Title")
            self.assertEqual(get.call_count, 3)
            self.assertEqual(sleep.call_args_list, [call(1.5), call(3.0)])

    def test_missing_revision_fails_without_retry(self):
        for page in ({"missing": ""}, {"revisions": []}):
            with self.subTest(page=page), patch.object(
                gso.requests, "get", return_value=response({"query": {"pages": {"1": page}}})
            ) as get, patch.object(gso.time, "sleep") as sleep:
                with self.assertRaisesRegex(RuntimeError, "no revision found"):
                    gso.fetch_wikitext("https://example.test/api", "Title")
                get.assert_called_once()
                sleep.assert_not_called()

    def test_permanent_api_error_preserves_cause(self):
        with patch.object(
            gso.requests, "get", return_value=response({"error": {"code": "invalidtitle"}})
        ) as get, patch.object(gso.time, "sleep") as sleep:
            with self.assertRaisesRegex(RuntimeError, "MediaWiki API error invalidtitle"):
                gso.fetch_wikitext("https://example.test/api", "Title")
            get.assert_called_once()
            sleep.assert_not_called()

    def test_network_errors_still_retry(self):
        with patch.object(
            gso.requests, "get",
            side_effect=[requests.Timeout("timed out"), response(VALID_REVISION)],
        ) as get, patch.object(gso.time, "sleep") as sleep:
            self.assertEqual(gso.fetch_wikitext("https://example.test/api", "Title"), "wikitext")
            self.assertEqual(get.call_count, 2)
            sleep.assert_called_once_with(1.5)


if __name__ == "__main__":
    unittest.main()
