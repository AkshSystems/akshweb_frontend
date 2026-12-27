"""Regression tests for bounded canonical redirect checks."""
import importlib.util
import socket
import unittest
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import patch
from urllib.error import URLError

spec = importlib.util.spec_from_file_location("audit", Path(__file__).with_name("security-audit.py"))
audit = importlib.util.module_from_spec(spec)
spec.loader.exec_module(audit)


class RedirectChecks(unittest.TestCase):
    def test_direct_redirect(self):
        with patch.object(audit, "request", return_value=(308, {"location": "https://akshsystems.com/"}, b"")), patch.object(audit.subprocess, "run") as fallback:
            self.assertEqual(audit.www_redirect()[0], 308)
            fallback.assert_not_called()

    def test_http_error_is_not_masked(self):
        with patch.object(audit, "request", return_value=(503, {}, b"")), patch.object(audit.subprocess, "run") as fallback:
            self.assertEqual(audit.www_redirect()[0], 503)
            fallback.assert_not_called()

    def test_ipv4_fallback_uses_final_response(self):
        response = SimpleNamespace(returncode=0, stdout="HTTP/1.1 200 Connection established\n\nHTTP/2 308\nlocation: https://akshsystems.com/\n\n")
        with patch.object(audit, "request", side_effect=URLError(socket.gaierror(-2, "dns"))), patch.object(audit.time, "sleep"), patch.object(audit.subprocess, "run", return_value=response) as fallback:
            status, headers, transport = audit.www_redirect()
            self.assertEqual(status, 308)
            self.assertEqual(headers["location"], "https://akshsystems.com/")
            self.assertIn("DNS", transport)
            args = fallback.call_args.args[0]
            self.assertNotIn("--insecure", args)
            self.assertNotIn("--location", args)

    def test_fallback_failure_propagates(self):
        with patch.object(audit, "request", side_effect=URLError(TimeoutError())), patch.object(audit.time, "sleep"), patch.object(audit.subprocess, "run", return_value=SimpleNamespace(returncode=60, stdout="")):
            with self.assertRaisesRegex(OSError, "curl exit 60"):
                audit.www_redirect()

    def test_incorrect_redirect_fails_gate(self):
        with patch.object(audit, "request", return_value=(200, {}, b"")), patch.object(audit, "www_redirect", return_value=(503, {}, "urllib")):
            rows = audit.production()
            row = next(r for r in rows if r["check"] == "HTTPS www canonical redirect")
            self.assertEqual(row["status"], "ERROR")

    def test_zap_locations_do_not_expose_query_or_raw_evidence(self):
        finding = {"instances": [
            {"uri": "http://fixture:3001/assets/index-abc.js?token=example", "evidence": "secret"},
            {"uri": "http://fixture:3001/contact?email=private@example.com"},
            {"uri": "http://fixture:3001/api/contacts/private-id"},
        ]}
        self.assertEqual(audit.zap_location_categories(finding), "/contact, API, static asset")


if __name__ == "__main__":
    unittest.main()
