"""Exercise the static HTTP handler in memory without binding a socket."""
import io
import unittest

from serve import ROOT, Preview


class Request:
    def __init__(self, path, host):
        self.body = io.BytesIO(f"GET {path} HTTP/1.0\r\nHost: {host}\r\n\r\n".encode())
        self.response = io.BytesIO()

    def makefile(self, *_args):
        return self.body

    def sendall(self, data):
        self.response.write(data)


@unittest.skipUnless((ROOT / "index.html").is_file(), "Build the static export first")
class PreviewTests(unittest.TestCase):
    def get(self, path, host="127.0.0.1:9002"):
        req = Request(path, host)
        Preview(req, ("127.0.0.1", 1234), None)
        return req.response.getvalue().split(b"\r\n\r\n", 1)[0]

    def test_routes(self):
        for path in ("/", "/app/?sample=1", "/login/", "/signup/"):
            headers = self.get(path)
            self.assertIn(b"200 OK", headers)
            self.assertIn(b"Content-Security-Policy:", headers)
            self.assertIn(b"script-src 'self' 'sha256-", headers)
            self.assertIn(b"X-Frame-Options: DENY", headers)

    def test_restricted_preview(self):
        self.assertIn(b"400 Bad Request", self.get("/", "unknown.test"))
        self.assertIn(b"404", self.get("/_next/"))
        self.assertIn(b"404", self.get("/../package.json"))
