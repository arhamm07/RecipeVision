import base64
import io
import os
import unittest
from unittest.mock import patch

from PIL import Image

from recipevision import create_app, llm, retrieval, vision
from recipevision.models import Recipe


class ApiTests(unittest.TestCase):
    def setUp(self):
        self.app = create_app({"TESTING": True, "SQLALCHEMY_DATABASE_URI": "sqlite://"})
        self.client = self.app.test_client()
        buf = io.BytesIO()
        Image.new("L", (2, 2)).save(buf, format="PNG")
        self.image = "data:image/png;base64," + base64.b64encode(buf.getvalue()).decode()

    def login(self, email):
        credentials = {"email": email, "password": "example-password"}
        self.assertEqual(self.client.post("/api/register", json=credentials).status_code, 200)
        token = self.client.post("/api/login", json=credentials).get_json()["token"]
        return {"Authorization": f"Bearer {token}"}

    def test_history(self):
        url = "/api/chats"
        self.assertEqual(self.client.get(url).status_code, 401)
        headers = self.login("first@example.org")
        recipe = {"title": "Tea", "ingredients": ["Water"], "instructions": ["Boil"]}
        payload = {"title": "Drink", "recipes": [recipe]}
        response = self.client.post(url, json=payload, headers=headers)
        item = f"{url}/{response.get_json()['chat_id']}"
        chats = self.client.get(url, headers=headers).get_json()
        self.assertEqual(chats[0]["recipes"][0]["ingredients"], ["Water"])
        other = self.login("second@example.org")
        self.assertEqual(self.client.delete(item, headers=other).status_code, 404)
        self.assertEqual(self.client.delete(item, headers=headers).status_code, 200)
        with self.app.app_context():
            self.assertEqual(Recipe.query.count(), 0)

    def test_invalid_recipe_leaves_no_chat(self):
        headers = self.login("first@example.org")
        payload = {"recipes": [{}, {"ingredients": "invalid"}]}
        response = self.client.post("/api/chats", json=payload, headers=headers)
        self.assertEqual(response.status_code, 400)
        self.assertEqual(self.client.get("/api/chats", headers=headers).get_json(), [])

    def test_validation(self):
        for payload in [{"k": True}, {"alpha": 2}, {"image": "invalid"}]:
            response = self.client.post("/api/generate-recipe", json={"image": self.image, **payload})
            self.assertEqual(response.status_code, 400)

    @patch.object(vision, "food_caption", return_value="pizza")
    @patch.object(retrieval, "search", return_value=[{"title": "Pizza"}])
    def test_search(self, search, caption):
        response = self.client.post("/api/generate-recipe", json={"image": self.image})
        self.assertEqual(response.get_json()["count"], 1)
        caption.assert_called_once()
        self.assertEqual(search.call_args.args[0].mode, "RGB")
        self.assertEqual(search.call_args.args[1:], ("pizza", 5, 0.5))

    @patch.dict(os.environ, OPENROUTER_API_KEY="test")
    @patch.object(vision, "food_caption", return_value="pizza")
    @patch.object(llm, "generate", return_value={"title": "Pizza"})
    def test_generation(self, generate, caption):
        self.login("ai@example.org")
        response = self.client.post("/api/generate-recipe-llm", json={"image": self.image})
        self.assertEqual(response.get_json()["recipe"]["title"], "Pizza")
        caption.assert_called_once()
        generate.assert_called_once_with("pizza")

    @patch.object(vision, "food_caption", side_effect=OSError("private cache path"))
    def test_missing_model(self, _caption):
        with self.assertLogs(self.app.logger, level="ERROR"):
            response = self.client.post("/api/generate-recipe", json={"image": self.image})
        self.assertEqual(response.status_code, 503)
        self.assertNotIn("private cache path", response.get_json()["error"])

    @patch.object(vision, "food_caption", return_value=None)
    @patch.object(retrieval, "search")
    def test_rejected_image_skips_search(self, search, _caption):
        response = self.client.post("/api/generate-recipe", json={"image": self.image})
        self.assertEqual(response.status_code, 400)
        search.assert_not_called()

    @patch.dict(os.environ, OPENROUTER_API_KEY="test")
    @patch.object(vision, "food_caption", return_value="pizza")
    @patch.object(llm, "generate", side_effect=llm.ProviderError("Model unavailable."))
    def test_unavailable_model(self, _generate, _caption):
        self.login("generation@example.org")
        response = self.client.post("/api/generate-recipe-llm", json={"image": self.image})
        self.assertEqual(response.status_code, 503)
        self.assertEqual(response.json["error"], "Model unavailable.")
