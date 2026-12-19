import base64
import io
import unittest
from unittest.mock import patch

from PIL import Image

from recipevision import create_app, vision
from recipevision.models import Chat, User, db


class SecurityTests(unittest.TestCase):
    def setUp(self):
        self.app = create_app({"TESTING": True, "SQLALCHEMY_DATABASE_URI": "sqlite://"})
        self.client = self.app.test_client()
        self.origin = {"Origin": "http://127.0.0.1:9002"}
        self.account = {"email": "guest@example.com", "password": "a test passphrase"}

    def sign_in(self):
        for endpoint in ("register", "login"):
            response = self.client.post("/api/" + endpoint, json=self.account, headers=self.origin)
            self.assertEqual(response.status_code, 200)
        return response

    def test_cookie_is_private_and_revoked(self):
        login = self.sign_in()
        self.assertNotIn("token", login.json)
        self.assertEqual(login.headers["Access-Control-Allow-Origin"], self.origin["Origin"])
        self.assertEqual(login.headers["Access-Control-Allow-Credentials"], "true")
        self.assertIn("HttpOnly", login.headers["Set-Cookie"])
        self.assertIn("SameSite=Strict", login.headers["Set-Cookie"])
        cookie = login.headers["Set-Cookie"].split(";")[0]
        self.assertEqual(self.client.get("/api/session").json["email"], self.account["email"])
        self.assertEqual(self.client.post("/api/logout", json={}).status_code, 200)
        replay = self.app.test_client(use_cookies=False)
        self.assertEqual(replay.get("/api/chats", headers={"Cookie": cookie}).status_code, 401)

    def test_origin_and_content_type(self):
        denied = self.client.post("/api/register", headers={"Origin": "https://other.test"}, json=self.account)
        self.assertEqual(denied.status_code, 403)
        self.assertNotIn("Access-Control-Allow-Origin", denied.headers)
        self.assertEqual(self.client.post("/api/login", data=self.account).status_code, 415)
        self.assertEqual(self.client.get("/api/chats", base_url="http://other.test").status_code, 400)
        self.assertEqual(self.client.get("/api/session").headers["Cache-Control"], "no-store")

    def test_login_rate_limit(self):
        for _ in range(12):
            self.assertEqual(self.client.post("/api/login", json={}).status_code, 401)
        self.assertEqual(self.client.post("/api/login", json={}).status_code, 429)

    def test_account_validation(self):
        for entry in ({"email": "bad"}, {"password": "short"}, {"password": {}}):
            response = self.client.post("/api/register", json={**self.account, **entry})
            self.assertEqual(response.status_code, 400)

    @patch.object(vision, "food_caption")
    def test_upload_limits_and_ai_auth(self, caption):
        buf = io.BytesIO()
        Image.new("RGB", (2, 2)).save(buf, format="GIF")
        data = {"image": base64.b64encode(buf.getvalue()).decode()}
        self.assertEqual(self.client.post("/api/generate-recipe-llm", json=data).status_code, 401)
        self.assertEqual(self.client.post("/api/generate-recipe", json=data).status_code, 400)
        self.app.config["MAX_CONTENT_LENGTH"] = 10
        self.assertEqual(self.client.post("/api/generate-recipe", json=data).status_code, 413)
        caption.assert_not_called()

    def test_history_pagination_privacy_and_validation(self):
        self.sign_in()
        with self.app.app_context():
            user = User.query.one()
            db.session.add_all([Chat(user_id=user.id, title=str(i)) for i in range(21)])
            db.session.commit()
        first = self.client.get("/api/chats/summary").json
        self.assertEqual(len(first["items"]), 20)
        self.assertTrue(first["more"])
        self.assertEqual(set(first["items"][0]), {"id", "title", "createdAt"})
        cursor = first["items"][-1]["id"]
        last = self.client.get(f"/api/chats/summary?before={cursor}").json
        self.assertEqual(len(last["items"]), 1)
        self.assertFalse(last["more"])
        for invalid in ({"url": "javascript:alert(1)"}, {"totalTime": []}, {"instructions": [0]}):
            self.assertEqual(self.client.post("/api/chats", json={"recipes": [invalid]}).status_code, 400)
        self.account["email"] = "other@example.org"
        self.sign_in()
        self.assertEqual(self.client.get("/api/chats/1").status_code, 404)
        self.assertFalse(self.client.get("/api/chats/summary").json["items"])
