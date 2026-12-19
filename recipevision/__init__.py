from .config import BASE, load_settings


def create_app(config=None):
    from flask import Flask

    from . import api, auth, history
    from .models import db
    from .security import install_security

    settings = load_settings()
    app = Flask(__name__, instance_path=str(BASE / "instance"))
    app.config.update(settings)
    app.config.update(config or {})
    install_security(app)
    db.init_app(app)
    for module in (api, auth, history):
        app.register_blueprint(module.bp)
    with app.app_context():
        db.create_all()
    app.logger.info("RecipeVision initialized with lazy model loading")
    return app
