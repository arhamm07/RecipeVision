from urllib.parse import urlsplit

from flask import Blueprint, jsonify, request
from PIL import Image
from sqlalchemy.orm import selectinload

from .api import decode_image
from .auth import token_required
from .models import Chat, Recipe, db

bp = Blueprint("history", __name__)


def summary(chat):
    return {
        "id": chat.id,
        "title": chat.title or "Untitled recipe",
        "createdAt": chat.created_at.isoformat() + "Z",
    }


def details(chat):
    return {
        **summary(chat),
        "imageUrl": chat.image_url,
        "k": chat.k,
        "alpha": chat.alpha,
        "recipes": [
            {
                "id": recipe.id,
                "imageUrl": recipe.image_url,
                "title": recipe.title,
                "ingredients": (recipe.ingredients or "").splitlines(),
                "instructions": (recipe.instructions or "").splitlines(),
                "totalTime": recipe.total_time,
                "yields": recipe.yields,
                "url": recipe.url,
            }
            for recipe in chat.recipes
        ],
    }


@bp.get("/api/chats/summary")
@token_required
def summaries(current_user):
    query = db.session.query(Chat.id, Chat.title, Chat.created_at).filter_by(user_id=current_user.id)
    before = request.args.get("before", type=int)
    if "before" in request.args:
        if before is None or not 0 < before < 2**63:
            return jsonify(message="Invalid cursor."), 400
        query = query.filter(Chat.id < before)
    rows = query.order_by(Chat.id.desc()).limit(21).all()
    return jsonify(items=[summary(row) for row in rows[:20]], more=len(rows) > 20)


@bp.get("/api/chats/<int:chat_id>")
@token_required
def get_chat(current_user, chat_id):
    chat = Chat.query.filter_by(id=chat_id, user_id=current_user.id).first()
    if not chat:
        return jsonify(message="Chat not found."), 404
    return jsonify(details(chat))


@bp.get("/api/chats")
@token_required
def get_chats(current_user):
    # Preserve the original full-history API for existing clients.
    chats = (
        Chat.query.options(selectinload(Chat.recipes))
        .filter_by(user_id=current_user.id)
        .order_by(Chat.created_at.desc())
        .all()
    )
    return jsonify([details(chat) for chat in chats])


def text(value, limit):
    if value is not None and (not isinstance(value, str) or len(value) > limit):
        raise ValueError
    return value


def link(value):
    value = text(value, 2048)
    if not value:
        return None
    parts = urlsplit(value)
    if parts.scheme != "https" or not parts.hostname or parts.username or parts.password:
        raise ValueError
    return value


def lines(value):
    if not isinstance(value, list) or len(value) > 250:
        raise ValueError
    if not all(isinstance(line, str) and len(line) <= 8000 for line in value):
        raise ValueError
    return "\n".join(value)


def parse_recipe(data):
    if not isinstance(data, dict):
        raise TypeError
    duration = data.get("totalTime")
    if duration is not None and (type(duration) not in (float, int) or not 0 <= duration < 10**8):
        raise ValueError
    return Recipe(
        image_url=link(data.get("imageUrl")),
        title=text(data.get("title"), 512),
        ingredients=lines(data.get("ingredients", [])),
        instructions=lines(data.get("instructions", [])),
        total_time=duration,
        yields=text(data.get("yields"), 256),
        url=link(data.get("url")),
    )


@bp.post("/api/chats")
@token_required
def save_chat(current_user):
    data = request.get_json(silent=True)
    if not isinstance(data, dict) or not isinstance(data.get("recipes"), list) or not 1 <= len(data["recipes"]) <= 20:
        return jsonify(message="Invalid recipe list."), 400
    k, alpha = data.get("k", 5), data.get("alpha", 0.5)
    if type(k) is not int or not 1 <= k <= 20 or type(alpha) not in (int, float) or not 0 <= alpha <= 1:
        return jsonify(message="Invalid search settings."), 400
    try:
        photo = data.get("imageUrl")
        if photo is not None:
            if not isinstance(photo, str) or not photo.startswith(("data:image/jpeg;base64,", "data:image/png;base64,", "data:image/webp;base64,")):
                raise ValueError
            decode_image(photo).close()
        chat = Chat(
            user_id=current_user.id, image_url=photo, title=text(data.get("title"), 512),
            k=k, alpha=alpha, recipes=[parse_recipe(item) for item in data["recipes"]],
        )
    except (TypeError, ValueError, SyntaxError, OSError, Image.DecompressionBombError):
        return jsonify(message="Invalid photo or recipe data."), 400
    db.session.add(chat)
    db.session.flush()
    chat_id = chat.id
    db.session.commit()
    return jsonify(message="Saved.", chat_id=chat_id)


@bp.delete("/api/chats/<int:chat_id>")
@token_required
def delete_chat(current_user, chat_id):
    chat = Chat.query.filter_by(id=chat_id, user_id=current_user.id).first()
    if not chat:
        return jsonify(message="Chat not found."), 404
    db.session.delete(chat)
    db.session.commit()
    return jsonify(message="Deleted.")
