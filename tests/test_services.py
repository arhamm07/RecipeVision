import unittest
from unittest.mock import Mock, patch

import numpy as np
from PIL import Image

from recipevision import llm, retrieval, vision


class ServiceTests(unittest.TestCase):
    def test_caption_and_food_check(self):
        image = Image.new("RGB", (8, 8))
        processor, model = Mock(), Mock()
        processor.batch_decode.return_value = ["two pizzas"]
        with patch.object(vision, "classifier") as classifier, patch.object(
            vision, "captioner", return_value=(processor, model)
        ):
            classifier.return_value.return_value = np.array([[0.9]])
            self.assertEqual(vision.food_caption(image), "two pizzas")
            model.generate.assert_called_once()
            classifier.return_value.return_value = np.array([[0.1]])
            self.assertIsNone(vision.food_caption(image))
            model.generate.assert_called_once()

    def test_keyword_phrases_and_plurals(self):
        for text in ("hot dogs", "panna cotta", "strawberries", "tomatoes", "pizzas"):
            with self.subTest(text=text):
                self.assertTrue(vision.has_food_word(text))
        self.assertFalse(vision.has_food_word("a hot day with dogs"))
        self.assertFalse(vision.has_food_word("a carpet in a classroom"))

    def test_non_food_caption(self):
        self.assertFalse(vision.has_food_word("a yellow bicycle"))

    def test_hybrid_weights(self):
        for alpha, expected, calls in [(0, 2, 1), (1, 6, 1), (0.25, 3, 2)]:
            model = Mock()
            model.encode.side_effect = lambda values, **kw: 6 if values == ["image"] else 2
            query = retrieval.hybrid_query(model, "image", "caption", alpha)
            self.assertEqual(query, expected)
            self.assertEqual(model.encode.call_count, calls)

    def test_search_ignores_missing_neighbors(self):
        model, index = Mock(), Mock()
        index.search.return_value = (None, [[0, -1]])
        row = {"ingredients": "• egg\n- salt", "instructions": "Mix", "total_time": "5"}
        with patch.object(retrieval, "resources", return_value=(model, index, [row], None)):
            recipes = retrieval.search("image", "pizza", 2, 1)
        self.assertEqual(len(recipes), 1)
        self.assertEqual(recipes[0]["ingredients"], ["egg", "salt"])
        self.assertEqual(recipes[0]["generated_caption"], "pizza")

    def test_full_precision_ranking(self):
        model, index = Mock(), Mock()
        model.encode.return_value = np.array([[1.0, 1.0]])
        index.search.return_value = (None, [[0, -1, 1]])
        vectors = np.array([[0, 0], [1, 1]])
        rows = [
            {"title": title, "ingredients": "", "instructions": "", "total_time": "1"}
            for title in ("far", "near")
        ]
        with patch.object(retrieval, "resources", return_value=(model, index, rows, vectors)):
            result = retrieval.search("image", "pizza", 1, 1)
        self.assertEqual([r["title"] for r in result], ["near"])

    def test_parse_recipe(self):
        text = "**Title:** Tea\nIngredients:\n- Water\n- Tea\nInstructions:\n1. Boil\n2. Steep"
        self.assertEqual(llm.parse_recipe(text), {
            "title": "Tea", "ingredients": ["Water", "Tea"], "instructions": ["Boil", "Steep"]
        })
        self.assertIsNone(llm.parse_recipe("No recipe generated."))
