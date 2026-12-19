"""Local browser boundaries and per-process request budgets."""
from collections import defaultdict, deque
from threading import Lock
from time import monotonic

from flask import jsonify, request
from flask_cors import CORS

ORIGINS = ("http://localhost:9002", "http://127.0.0.1:9002")
LIMITS = {
    "auth.login": 12, "auth.register": 6,
    "api.generate_recipe": 20, "history.save_chat": 30,
}


def install_security(app):
    CORS(app, resources={r"/api/.*": {"origins": list(ORIGINS)}},
         supports_credentials=True, allow_headers=["Content-Type", "Authorization"],
         methods=["GET", "POST", "DELETE", "OPTIONS"], always_send=False)
    attempts = defaultdict(deque)
    lock = Lock()

    @app.before_request
    def check_request():
        if request.host.split(":")[0] not in {"localhost", "127.0.0.1"}:
            return jsonify(error="Unrecognized host."), 400
        origin = request.headers.get("Origin")
        if origin is not None and origin not in ORIGINS:
            return jsonify(error="Origin not allowed."), 403
        if request.method == "OPTIONS":
            return None
        if request.method == "POST" and not request.is_json:
            return jsonify(error="Expected JSON."), 415
        if request.method in {"POST", "DELETE"} and request.headers.get("Sec-Fetch-Site") == "cross-site":
            return jsonify(error="Cross-site request rejected."), 403
        limit = LIMITS.get(request.endpoint)
        if limit:
            with lock:
                now = monotonic()
                recent = attempts[(request.remote_addr, request.endpoint)]
                while recent and now - recent[0] >= 60:
                    recent.popleft()
                if len(recent) >= limit:
                    return jsonify(error="Too many requests. Try again in a minute."), 429, {"Retry-After": "60"}
                recent.append(now)
        return None

    @app.after_request
    def headers(response):
        response.headers["Cache-Control"] = "no-store"
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["Content-Security-Policy"] = "default-src 'none'; frame-ancestors 'none'"
        response.headers["Referrer-Policy"] = "no-referrer"
        return response

    @app.errorhandler(413)
    def too_large(_error):
        return jsonify(error="Upload too large. Choose a smaller photo."), 413
