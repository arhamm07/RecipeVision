import os
import base64
import io
from flask import Flask, request, jsonify
from flask_cors import CORS
import logging
from datetime import datetime
from flask_sqlalchemy import SQLAlchemy
from werkzeug.security import generate_password_hash, check_password_hash
import jwt
from functools import wraps
from datetime import timedelta
from dotenv import load_dotenv

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

load_dotenv()  # Load environment variables from .env file

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
INSTANCE_DIR = os.path.join(BASE_DIR, 'instance')
os.makedirs(INSTANCE_DIR, exist_ok=True)
DB_PATH = os.path.join(INSTANCE_DIR, 'recipevision.db')

app = Flask(__name__)
CORS(app)  # Enable CORS for all routes

# --- Database Setup ---
app.config['SQLALCHEMY_DATABASE_URI'] = f'sqlite:///{DB_PATH}'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['SECRET_KEY'] = os.environ.get('SECRET_KEY', 'recipevision-secret-key')
db = SQLAlchemy(app)

# --- Models ---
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
    recipes = db.relationship('Recipe', backref='chat', lazy=True)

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

# --- Auth Helpers ---
def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = None
        if 'Authorization' in request.headers:
            token = request.headers['Authorization'].split(' ')[-1]
        if not token:
            return jsonify({'message': 'Token is missing!'}), 401
        try:
            data = jwt.decode(token, app.config['SECRET_KEY'], algorithms=["HS256"])
            current_user = User.query.get(data['user_id'])
        except Exception as e:
            return jsonify({'message': 'Token is invalid!'}), 401
        return f(current_user, *args, **kwargs)
    return decorated

# --- Auth Endpoints ---
@app.route('/api/register', methods=['POST'])
def register():
    data = request.get_json()
    email = data.get('email')
    password = data.get('password')
    if not email or not password:
        return jsonify({'message': 'Email and password required'}), 400
    if User.query.filter_by(email=email).first():
        return jsonify({'message': 'User already exists'}), 400
    user = User(email=email)
    user.set_password(password)
    db.session.add(user)
    db.session.commit()
    return jsonify({'message': 'User registered successfully'})

@app.route('/api/login', methods=['POST'])
def login():
    data = request.get_json()
    email = data.get('email')
    password = data.get('password')
    user = User.query.filter_by(email=email).first()
    if not user or not user.check_password(password):
        return jsonify({'message': 'Invalid credentials'}), 401
    token = jwt.encode({
        'user_id': user.id,
        'email': user.email,
        'exp': datetime.utcnow() + timedelta(hours=24)
    }, app.config['SECRET_KEY'], algorithm="HS256")
    return jsonify({'token': token})

# --- Chat/Recipe History Endpoints ---
@app.route('/api/chats', methods=['GET'])
@token_required
def get_chats(current_user):
    chats = Chat.query.filter_by(user_id=current_user.id).all()
    result = []
    for chat in chats:
        result.append({
            'id': chat.id,
            'imageUrl': chat.image_url,
            'title': chat.title,
            'createdAt': chat.created_at.isoformat(),
            'k': chat.k,
            'alpha': chat.alpha,
            'recipes': [
                {
                    'id': recipe.id,
                    'imageUrl': recipe.image_url,
                    'title': recipe.title,
                    'ingredients': recipe.ingredients.split('\n') if recipe.ingredients else [],
                    'instructions': recipe.instructions.split('\n') if recipe.instructions else [],
                    'totalTime': recipe.total_time,
                    'yields': recipe.yields,
                    'url': recipe.url
                } for recipe in chat.recipes
            ]
        })
    return jsonify(result)

@app.route('/api/chats', methods=['POST'])
@token_required
def save_chat(current_user):
    data = request.get_json()
    chat = Chat(
        user_id=current_user.id,
        image_url=data.get('imageUrl'),
        title=data.get('title'),
        k=data.get('k'),
        alpha=data.get('alpha')
    )
    db.session.add(chat)
    db.session.commit()
    for recipe_data in data.get('recipes', []):
        recipe = Recipe(
            chat_id=chat.id,
            image_url=recipe_data.get('imageUrl'),
            title=recipe_data.get('title'),
            ingredients='\n'.join(recipe_data.get('ingredients', [])),
            instructions='\n'.join(recipe_data.get('instructions', [])),
            total_time=recipe_data.get('totalTime'),
            yields=recipe_data.get('yields'),
            url=recipe_data.get('url')
        )
        db.session.add(recipe)
    db.session.commit()
    return jsonify({'message': 'Chat and recipes saved successfully', 'chat_id': chat.id})

@app.route('/api/chats/<int:chat_id>', methods=['DELETE'])
@token_required
def delete_chat(current_user, chat_id):
    chat = Chat.query.filter_by(id=chat_id, user_id=current_user.id).first()
    if not chat:
        return jsonify({'message': 'Chat not found'}), 404
    # Delete all recipes associated with the chat
    Recipe.query.filter_by(chat_id=chat.id).delete()
    db.session.delete(chat)
    db.session.commit()
    return jsonify({'message': 'Chat deleted successfully'})

# --- Simple recipe generation endpoint ---
@app.route('/api/generate-recipe', methods=['POST'])
def generate_recipe():
    """
    Simple mock recipe generation endpoint for testing
    """
    try:
        data = request.get_json()
        logger.info("Received recipe generation request")
        
        if not data or 'image' not in data:
            return jsonify({'error': 'Image data is required'}), 400
        
        # Extract parameters
        k = data.get('k', 5)
        alpha = data.get('alpha', 0.5)
        
        # Validate parameters
        if not (1 <= k <= 20):
            return jsonify({'error': 'k must be between 1 and 20'}), 400
        if not (0 <= alpha <= 1):
            return jsonify({'error': 'alpha must be between 0 and 1'}), 400
        
        # Mock recipe results
        mock_recipes = [
            {
                'title': 'Delicious Pasta Dish',
                'ingredients': [
                    '1 lb spaghetti',
                    '2 tbsp olive oil',
                    '3 cloves garlic, minced',
                    '1 can crushed tomatoes',
                    'Fresh basil leaves',
                    'Salt and pepper to taste'
                ],
                'instructions': [
                    'Bring a large pot of salted water to boil',
                    'Cook spaghetti according to package directions',
                    'In a pan, heat olive oil and sauté garlic until fragrant',
                    'Add crushed tomatoes and simmer for 10 minutes',
                    'Drain pasta and toss with sauce',
                    'Garnish with fresh basil and serve'
                ],
                'total_time': 25.0,
                'yields': '4 servings',
                'url': 'https://example.com/recipe1',
                'image_url': 'https://example.com/image1.jpg',
                'generated_caption': 'A delicious pasta dish with tomato sauce'
            },
            {
                'title': 'Grilled Chicken Salad',
                'ingredients': [
                    '2 chicken breasts',
                    'Mixed greens',
                    '1 cucumber, sliced',
                    'Cherry tomatoes',
                    '2 tbsp balsamic vinegar',
                    '3 tbsp olive oil'
                ],
                'instructions': [
                    'Season chicken breasts with salt and pepper',
                    'Grill chicken for 6-8 minutes per side',
                    'Let chicken rest, then slice',
                    'Combine greens, cucumber, and tomatoes in a bowl',
                    'Whisk together vinegar and olive oil for dressing',
                    'Top salad with sliced chicken and drizzle with dressing'
                ],
                'total_time': 20.0,
                'yields': '2 servings',
                'url': 'https://example.com/recipe2',
                'image_url': 'https://example.com/image2.jpg',
                'generated_caption': 'Fresh grilled chicken salad with mixed greens'
            }
        ]
        
        return jsonify({
            'success': True,
            'recipes': mock_recipes[:k],
            'count': len(mock_recipes[:k])
        })
        
    except Exception as e:
        logger.error(f"Error in generate_recipe: {e}")
        return jsonify({'error': 'Internal server error'}), 500

@app.route('/api/generate-recipe-llm', methods=['POST'])
def generate_recipe_llm():
    """
    Mock LLM recipe generation endpoint for testing
    """
    try:
        data = request.get_json()
        if not data or 'image' not in data:
            return jsonify({'error': 'Image data is required'}), 400
        
        mock_caption = "A delicious homemade dish with vegetables and herbs"
        mock_recipe = {
            'title': 'Herb Roasted Vegetables',
            'ingredients': [
                '2 cups mixed vegetables',
                '2 tbsp olive oil',
                '1 tsp dried herbs',
                'Salt and pepper to taste'
            ],
            'instructions': [
                'Preheat oven to 400°F (200°C)',
                'Wash and chop vegetables into bite-sized pieces',
                'Toss vegetables with olive oil and seasonings',
                'Roast for 20-25 minutes until tender and golden'
            ]
        }
        
        return jsonify({
            'success': True, 
            'caption': mock_caption,
            'recipe': mock_recipe
        })
    except Exception as e:
        logger.error(f"Error in generate_recipe_llm: {e}")
        return jsonify({'error': 'Internal server error'}), 500

# --- Utility Endpoints ---
@app.route('/', methods=['GET'])
def root():
    """Root endpoint with API information"""
    logger.info("Root endpoint accessed")
    return jsonify({
        'message': 'RecipeVision API (Simple Mode)',
        'version': '1.0.0-simple',
        'endpoints': ['/api/register', '/api/login', '/api/generate-recipe', '/api/chats'],
        'status': 'running'
    })

@app.route('/test', methods=['GET'])
def test():
    """Test endpoint to verify connection"""
    logger.info("Test endpoint accessed")
    return jsonify({
        'success': True,
        'message': 'Backend is running and accessible (Simple Mode)',
        'timestamp': str(datetime.now())
    })

if __name__ == '__main__':
    with app.app_context():
        db.create_all()
    
    logger.info("Starting RecipeVision API (Simple Mode)...")
    
    # Run the Flask app
    app.run(host='0.0.0.0', port=5000, debug=True)