import re
import secrets
import time
from functools import wraps

import jwt
from flask import Blueprint, current_app, jsonify, request
from sqlalchemy.exc import IntegrityError

from .models import LoginSession, User, db

bp = Blueprint("auth", __name__)
COOKIE = "rv_session"
LIFETIME = 24 * 3600


def claims():
    header = request.headers.get("Authorization")
    token = header.removeprefix("Bearer ") if header else request.cookies.get(COOKIE)
    if not token or (header and not header.startswith("Bearer ")):
        return None
    try:
        data = jwt.decode(
            token, current_app.config["SECRET_KEY"], algorithms=["HS256"],
            options={"require": ["jti", "user_id", "exp"]},
        )
    except jwt.InvalidTokenError:
        return None
    if type(data["user_id"]) is not int or not isinstance(data["jti"], str):
        return None
    return data if db.session.get(LoginSession, data["jti"]) else None


def current_user():
    data = claims()
    return db.session.get(User, data["user_id"]) if data else None


def token_required(view):
    @wraps(view)
    def decorated(*args, **kwargs):
        user = current_user()
        if user is None:
            return jsonify(message="Please sign in again."), 401
        return view(user, *args, **kwargs)
    return decorated


def credentials():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return None, None
    email, password = data.get("email"), data.get("password")
    if not isinstance(email, str) or not isinstance(password, str):
        return None, None
    if len(email) > 120 or len(password) > 256:
        return None, None
    return email.strip(), password


@bp.post("/api/register")
def register():
    email, password = credentials()
    if not email or not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", email):
        return jsonify(message="Enter a valid email address."), 400
    if len(password) < 12:
        return jsonify(message="Use at least 12 characters for your password."), 400
    user = User(email=email)
    user.set_password(password)
    db.session.add(user)
    try:
        db.session.commit()
    except IntegrityError:
        db.session.rollback()
        return jsonify(message="This email is already registered. Try signing in."), 409
    return jsonify(message="Account created.")


@bp.post("/api/login")
def login():
    email, password = credentials()
    user = User.query.filter_by(email=email).first() if email and password else None
    if not user or not user.check_password(password):
        return jsonify(message="Incorrect email or password."), 401

    now = int(time.time())
    sid = secrets.token_hex(32)
    LoginSession.query.filter(LoginSession.expires <= now).delete()
    db.session.add(LoginSession(id=sid, expires=now + LIFETIME))
    db.session.commit()
    token = jwt.encode(
        {"user_id": user.id, "jti": sid, "exp": now + LIFETIME},
        current_app.config["SECRET_KEY"], algorithm="HS256",
    )
    # Browser clients receive credentials only in the HttpOnly cookie.
    if request.headers.get("Origin") or request.headers.get("Sec-Fetch-Mode"):
        response = jsonify(email=user.email)
    else:
        response = jsonify(token=token)
    response.set_cookie(
        COOKIE, token, max_age=LIFETIME, httponly=True, samesite="Strict",
        secure=request.is_secure or current_app.config["SESSION_COOKIE_SECURE"], path="/api",
    )
    return response


@bp.get("/api/session")
def session_info():
    user = current_user()
    return jsonify(email=user.email if user else None)


@bp.post("/api/logout")
def logout():
    data = claims()
    if data:
        LoginSession.query.filter_by(id=data["jti"]).delete()
        db.session.commit()
    response = jsonify(success=True)
    response.delete_cookie(COOKIE, path="/api", httponly=True, samesite="Strict")
    return response
