"""Loopback-only preview of the static Next.js export."""
import base64
import hashlib
import re
from functools import lru_cache
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parent / "out"


@lru_cache(maxsize=16)
def policy(page):
    # Next embeds route data and bootstrapping scripts into each exported HTML file.
    scripts = re.findall(rb"<script[^>]*>(.*?)</script>", page.read_bytes(), re.S)
    hashes = {
        "'sha256-" + base64.b64encode(hashlib.sha256(s).digest()).decode() + "'"
        for s in scripts if s
    }
    return (
        "default-src 'self'; base-uri 'none'; object-src 'none'; frame-ancestors 'none'; "
        "form-action 'self'; style-src 'self' 'unsafe-inline'; "
        "img-src 'self' data: https://www.allrecipes.com https://cdn.jwplayer.com; "
        "connect-src 'self' http://127.0.0.1:5000 http://localhost:5000; "
        "script-src 'self' " + " ".join(sorted(hashes))
    )


class Preview(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def send_head(self):
        if self.headers.get("Host") not in ("localhost:9002", "127.0.0.1:9002"):
            return self.send_error(400)
        path = Path(self.translate_path(self.path)).resolve()
        if not path.is_relative_to(ROOT):
            return self.send_error(404)
        if path.is_dir():
            path = path / "index.html"
        if path.suffix == ".html" and path.is_file():
            self.page_policy = policy(path)
        return super().send_head()

    def list_directory(self, path):
        return self.send_error(404)

    def end_headers(self):
        if hasattr(self, "page_policy"):
            self.send_header("Content-Security-Policy", self.page_policy)
        self.send_header("X-Frame-Options", "DENY")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "no-referrer")
        self.send_header("Permissions-Policy", "camera=(), microphone=(), geolocation=()")
        if self.path.startswith("/_next/static/"):
            self.send_header("Cache-Control", "public, max-age=31536000, immutable")
        else:
            self.send_header("Cache-Control", "no-cache")
        super().end_headers()


if __name__ == "__main__":
    if not (ROOT / "index.html").is_file():
        raise SystemExit("Run npm run build first.")
    with ThreadingHTTPServer(("127.0.0.1", 9002), Preview) as server:
        print("RecipeVision is available at http://127.0.0.1:9002")
        server.serve_forever()
