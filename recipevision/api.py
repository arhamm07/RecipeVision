import base64
import io
from datetime import datetime

from flask import Blueprint, current_app, jsonify, request
from PIL import Image, ImageOps

from . import auth, config, llm, retrieval, vision
from .models import db

bp = Blueprint("api", __name__)


@bp.get("/")
def root():
    return jsonify(message="RecipeVision API", version="1.0.0",
                   endpoint="/api/generate-recipe", status="running")


@bp.get("/test")
def test_connection():
    return jsonify(success=True, message="Backend is running and accessible",
                   timestamp=str(datetime.now()))


def decode_image(value):
    if value.startswith("data:image"):
        _, value = value.split(",", 1)
    raw = base64.b64decode(value, validate=True)
    if len(raw) > 4 * 1024 * 1024:
        raise ValueError("Image too large")
    with Image.open(io.BytesIO(raw), formats=["JPEG", "PNG", "WEBP"]) as image:
        if image.width * image.height > 16_000_000 or getattr(image, "is_animated", False):
            raise ValueError("Unsupported dimensions or animation")
        return ImageOps.exif_transpose(image).convert("RGB")


@bp.post("/api/generate-recipe", defaults={"use_llm": False})
@bp.post("/api/generate-recipe-llm", defaults={"use_llm": True})
def generate_recipe(use_llm):
    data = request.get_json(silent=True)
    if not isinstance(data, dict) or not isinstance(data.get("image"), str):
        return jsonify(error="Image data is required"), 400

    k, alpha = data.get("k", 5), data.get("alpha", 0.5)
    if not use_llm:
        if type(k) is not int or not 1 <= k <= 20:
            return jsonify(error="k must be between 1 and 20"), 400
        if type(alpha) not in (int, float) or not 0 <= alpha <= 1:
            return jsonify(error="alpha must be between 0 and 1"), 400
    elif auth.current_user() is None:
        return jsonify(error="Sign in to create a recipe with AI."), 401
    elif not config.router_key():
        return jsonify(error="LLM generation is not configured"), 503

    if use_llm:
        # Release the authentication query's connection during model inference.
        db.session.remove()

    try:
        image = decode_image(data["image"])
    except (ValueError, SyntaxError, OSError, Image.DecompressionBombError):
        return jsonify(error="Invalid image data"), 400

    try:
        caption = vision.food_caption(image)
        if not caption:
            return jsonify(error="Image is not food"), 400
        if use_llm:
            recipe = llm.generate(caption)
            if not recipe:
                return jsonify(error="Failed to parse recipe"), 502
            return jsonify(success=True, caption=caption, recipe=recipe)

        recipes = retrieval.search(image, caption, k, alpha)
        return jsonify(success=True, recipes=recipes, count=len(recipes))
    except llm.ProviderError as exc:
        current_app.logger.warning("OpenRouter model %s: %s", config.router_model(), exc)
        return jsonify(error=str(exc)), exc.status
    except OSError:
        current_app.logger.exception("Generation resource unavailable")
        return jsonify(error="Recipe generation resources are unavailable"), 503
    except Exception:
        current_app.logger.exception("Recipe generation failed")
        return jsonify(error="Internal server error"), 500
