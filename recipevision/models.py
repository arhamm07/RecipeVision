from datetime import datetime

from flask_sqlalchemy import SQLAlchemy
from werkzeug.security import check_password_hash, generate_password_hash

db = SQLAlchemy()


class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(128), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    chats = db.relationship('Chat', backref='user', lazy=True)

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        return check_password_hash(self.password_hash, password)


class Chat(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    image_url = db.Column(db.String(255))
    title = db.Column(db.String(255))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    k = db.Column(db.Integer)
    alpha = db.Column(db.Float)
    recipes = db.relationship('Recipe', backref='chat', cascade='all, delete-orphan')


class Recipe(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    chat_id = db.Column(db.Integer, db.ForeignKey('chat.id'), nullable=False)
    image_url = db.Column(db.String(255))
    title = db.Column(db.String(255))
    ingredients = db.Column(db.Text)
    instructions = db.Column(db.Text)
    total_time = db.Column(db.Float)
    yields = db.Column(db.String(64))
    url = db.Column(db.String(255))


class LoginSession(db.Model):
    """Only the signed token carries user identity. This table enables revocation."""
    id = db.Column(db.String(64), primary_key=True)
    expires = db.Column(db.Integer, nullable=False, index=True)
