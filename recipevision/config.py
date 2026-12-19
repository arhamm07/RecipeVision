"""Shared paths and defaults for the API and desktop client."""
import logging
import os
import secrets
from pathlib import Path

BASE = Path(__file__).resolve().parents[1]
ASSETS = BASE / "assets"
RECIPES = ASSETS / "pre_processed_recipes.csv"
INDEX = ASSETS / "indexes/text_index.faiss"
CLASSIFIER = ASSETS / "model/mobilenetv2_food_not_food.h5"
KEYWORDS = ASSETS / "food_keywords.json"
EMBEDDINGS = ASSETS / "embeddings/text_embeddings.npy"
CLIP_MODEL = "clip-ViT-B-32"
CLIP_DIMENSIONS = 512
BLIP_MODEL = "Salesforce/blip-image-captioning-base"
CAPTION_LENGTH = 50
FOOD_THRESHOLD = 0.70
OPENROUTER_URL = "https://openrouter.ai/api/v1"
DEFAULT_LLM = "openrouter/free"


def load_settings():
    from dotenv import load_dotenv

    load_dotenv(BASE / ".env")
    logging.basicConfig(
        level=os.getenv("LOG_LEVEL", "INFO").upper(),
        format="%(asctime)s %(levelname)s %(name)s %(message)s",
    )
    return {
        "MAX_CONTENT_LENGTH": 6 * 1024 * 1024,
        "SESSION_COOKIE_SECURE": os.getenv("COOKIE_SECURE") == "1",
        "SECRET_KEY": os.getenv("SECRET_KEY") or secrets.token_hex(32),
        "SQLALCHEMY_DATABASE_URI": os.getenv("DATABASE_URL", "sqlite:///recipevision.db"),
        "SQLALCHEMY_TRACK_MODIFICATIONS": False,
    }


def router_key():
    return os.getenv("OPENROUTER_API_KEY")


def router_model():
    return os.getenv("OPENROUTER_MODEL", DEFAULT_LLM)
