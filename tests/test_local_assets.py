"""Optional checks of real local artifacts without external model downloads."""
import os
import unittest

import numpy as np

from recipevision import config, retrieval, vision


@unittest.skipUnless(os.getenv("RV_TEST_ASSETS") == "1", "requires local ML artifacts")
class LocalAssetTests(unittest.TestCase):
    def test_classifier_graph_matches_eager(self):
        import tensorflow as tf

        reference = tf.keras.models.load_model(str(config.CLASSIFIER), compile=False)
        predict = vision.classifier()
        rng = np.random.default_rng(12)
        for _ in range(3):
            pixels = rng.random((1, 224, 224, 3), dtype=np.float32)
            expected = reference(pixels, training=False).numpy()
            np.testing.assert_allclose(predict(pixels).numpy(), expected, atol=1e-5)
        self.assertIs(predict, vision.classifier())
        self.assertEqual(predict.experimental_get_tracing_count(), 1)

    def test_index_and_csv(self):
        import faiss

        index = faiss.read_index(str(config.INDEX))
        rows = retrieval.load_rows(config.RECIPES)
        vectors = np.load(config.EMBEDDINGS, mmap_mode="r")
        self.assertTrue(index.is_trained)
        self.assertEqual(index.ntotal, len(rows))
        self.assertEqual(vectors.shape, (index.ntotal, index.d))
        self.assertEqual(index.d, config.CLIP_DIMENSIONS)
        for i in (0, len(rows) // 2, len(rows) - 1):
            distances, ids = index.search(vectors[i:i + 1], 5)
            self.assertTrue(np.isfinite(distances).all())
            self.assertIn(i, ids[0])
            self.assertTrue(retrieval.format_recipe(rows[i], "test")["title"])


@unittest.skipUnless(os.getenv("RV_TEST_MODELS") == "1", "requires cached BLIP and CLIP")
class RetrievalTests(unittest.TestCase):
    def test_pizza_upload(self):
        import base64

        from recipevision import create_app

        image = (config.BASE / "Frontend/originals/intro.png").read_bytes()
        app = create_app({"SQLALCHEMY_DATABASE_URI": "sqlite://", "TESTING": True})
        result = app.test_client().post("/api/generate-recipe", json={
            "image": "data:image/png;base64," + base64.b64encode(image).decode("ascii"),
            "k": 5,
        })
        self.assertEqual(result.status_code, 200, result.get_json())
        recipes = result.get_json()["recipes"]
        self.assertEqual(len(recipes), 5)
        self.assertTrue(any("pizza" in r["title"].lower() for r in recipes))
