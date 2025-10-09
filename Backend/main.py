import faiss
import numpy as np
import pandas as pd
from sentence_transformers import SentenceTransformer
from PIL import Image
import torch
import os
import base64
import io
from flask import Flask, request, jsonify
from flask_cors import CORS
from transformers import BlipProcessor, BlipForConditionalGeneration
import logging
from datetime import datetime
from flask_sqlalchemy import SQLAlchemy
from werkzeug.security import generate_password_hash, check_password_hash
import jwt
from functools import wraps
from datetime import timedelta
from dotenv import load_dotenv
import json
import tensorflow as tf
import warnings
warnings.filterwarnings("ignore")
import re

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

load_dotenv()  # This will load variables from .env into os.environ

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
INSTANCE_DIR = os.path.join(BASE_DIR, 'instance')
os.makedirs(INSTANCE_DIR, exist_ok=True)
DB_PATH = os.path.join(INSTANCE_DIR, 'recipevision.db')

app = Flask(__name__)
CORS(app)  # Enable CORS for all routes

# --- Database Setup ---
app.config['SQLALCHEMY_DATABASE_URI'] = f'sqlite:///{DB_PATH}'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['SECRET_KEY'] = 'recipevision'  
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
                    'ingredients': recipe.ingredients.split('\n'),
                    'instructions': recipe.instructions.split('\n'),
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


class RecipeRetriever:
    def __init__(self, model_name='clip-ViT-B-32', device='cuda' if torch.cuda.is_available() else 'cpu'):
        logger.info("Initializing the Recipe Retriever...")
        self.device = device

        MODEL_PATH = "model/mobilenetv2_food_not_food.h5"
        self.food_model = tf.keras.models.load_model(MODEL_PATH)
    
        # 2. Load keyword whitelist
        KW_FILE = "food_keywords.json"
        with open(KW_FILE, "r", encoding="utf-8") as f:
            self.FOOD_WORDS = {w.lower() for w in json.load(f)}
    
            
        # --- Load CLIP Model ---
        logger.info(f"Loading CLIP model '{model_name}' onto {self.device}...")
        self.clip_model = SentenceTransformer(model_name, device=self.device)
        
        # --- Load Image Captioning Model ---
        logger.info("Loading Image Captioning model...")
        caption_model_id = "Salesforce/blip-image-captioning-base"
        self.caption_processor = BlipProcessor.from_pretrained(caption_model_id)
        self.caption_model = BlipForConditionalGeneration.from_pretrained(caption_model_id)
        self.caption_model = self.caption_model.to(self.device)
        logger.info("Captioning model loaded.")
        
        # --- Load Data and Indexes ---
        self.df = pd.read_csv('pre_processed_recipes.csv').dropna(subset=['image_name']).reset_index(drop=True)
        self.text_index = faiss.read_index('indexes/text_index.faiss')
        
        if self.device == 'cuda' and hasattr(faiss, 'get_num_gpus') and faiss.get_num_gpus() > 0:
            logger.info("Moving FAISS index to GPU...")
            try:
                res = faiss.StandardGpuResources()
                self.text_index = faiss.index_cpu_to_gpu(res, 0, self.text_index)
            except:
                logger.info("GPU FAISS not available, using CPU")
            
        logger.info("Retriever initialized successfully!")


    def generate_caption(self, image):
        """Generates a text caption for a given image."""
        try:
            # Convert PIL image to RGB if needed
            if image.mode != 'RGB':
                image = image.convert("RGB")
                
            inputs = self.caption_processor(images=image, return_tensors="pt")
            pixel_values = inputs.pixel_values.to(self.device)

            generated_ids = self.caption_model.generate(pixel_values=pixel_values, max_length=50)
            generated_caption = self.caption_processor.batch_decode(generated_ids, skip_special_tokens=True)[0].strip()
            return generated_caption
        except Exception as e:
            logger.error(f"Error generating caption: {e}")
            return "Food dish"

    def _has_food_token(self, text: str) -> bool:
        text = text.lower()
        for token in re.findall(r"\b\w+\b", text):
            if token in self.FOOD_WORDS or (token.endswith("s") and token[:-1] in self.FOOD_WORDS):
                return True
        return False
    
    def is_food_image(self, pil_img: Image.Image, threshold: float = 0.70) -> bool:
        """
        Returns True if the image is judged as *food*.
        Uses MobileNetV2 first, then double-checks the BLIP caption.
        """
        # --- MobileNetV2 score ---
        arr = np.array(pil_img.resize((224, 224))) / 255.0
        prob = float(self.food_model.predict(arr[None])[0])
        logger.info(f"[FoodCheck] MobileNetV2 probability: {prob:.3f} (threshold={threshold})")
        if prob < threshold:
            logger.info("[FoodCheck] Below probability threshold -> NON-FOOD")
            return False  # quick reject
    
        # --- Caption fallback ---
        caption = self.generate_caption(pil_img)  # re-use your existing BLIP
        logger.info(f"[FoodCheck] BLIP caption: '{caption}'")
        kw_match = self._has_food_token(caption)
        logger.info(f"[FoodCheck] Keyword match: {kw_match}")
        final_decision = kw_match
        logger.info(f"[FoodCheck] Final decision is_food_image: {final_decision}")
        return final_decision

    def search_with_generated_title(self, image, k=5, alpha=0.5):
        """
        Performs a hybrid search using the image and an AI-generated caption.

        Args:
            image (PIL.Image): The query image.
            k (int): The final number of results to return.
            alpha (float): The weight for the image embedding (0 to 1).
                           The text embedding weight will be (1 - alpha).
        """
        logger.info("Performing Hybrid Search with Generated Title")
        
        # --- Step 1: Generate the 'Title Inference' ---
        generated_title = self.generate_caption(image)
        logger.info(f"Generated Title Inference: '{generated_title}'")

        # --- Step 2: Create a Hybrid Query Embedding ---
        try:
            # Get the embedding for the image
            image_embedding = self.clip_model.encode([image], convert_to_numpy=True, show_progress_bar=False)
            
            # Get the embedding for the generated text
            text_embedding = self.clip_model.encode([generated_title], convert_to_numpy=True, show_progress_bar=False)
            
            # Combine the two embeddings using a weighted average
            hybrid_embedding = (alpha * image_embedding) + ((1 - alpha) * text_embedding)

            # --- Step 3: Search with the Hybrid Embedding ---
            # We search the TEXT index, as it contains the richest information
            distances, indices = self.text_index.search(hybrid_embedding, k)
            
            results_df = self.df.iloc[indices[0]].copy()
            
            # Convert DataFrame to list of dictionaries for JSON response
            results = []
            for _, row in results_df.iterrows():
                # Parse ingredients string into array
                ingredients_str = str(row['ingredients'])
                # Split by newlines and clean up each ingredient
                ingredients_list = []
                for ing in ingredients_str.split('\n'):
                    ing = ing.strip()
                    if ing and not ing.startswith('•') and not ing.startswith('-'):
                        ingredients_list.append(ing)
                    elif ing and (ing.startswith('•') or ing.startswith('-')):
                        # Remove bullet points and clean up
                        ing = ing.lstrip('•- ').strip()
                        if ing:
                            ingredients_list.append(ing)
                
                # Parse instructions string into array
                instructions_str = str(row['instructions'])
                # Split by newlines and clean up each instruction
                instructions_list = []
                for inst in instructions_str.split('\n'):
                    inst = inst.strip()
                    if inst and not inst.startswith('•') and not inst.startswith('-'):
                        instructions_list.append(inst)
                    elif inst and (inst.startswith('•') or inst.startswith('-')):
                        # Remove bullet points and clean up
                        inst = inst.lstrip('•- ').strip()
                        if inst:
                            instructions_list.append(inst)
                
                logger.info(f"Recipe: {row['title']}")
                logger.info(f"Ingredients count: {len(ingredients_list)}")
                logger.info(f"Instructions count: {len(instructions_list)}")
                logger.info(f"Sample ingredients: {ingredients_list[:3]}")
                logger.info(f"Sample instructions: {instructions_list[:3]}")
                
                recipe = {
                    'title': row['title'],
                    'ingredients': ingredients_list,
                    'instructions': instructions_list,
                    'total_time': float(row['total_time']),
                    'yields': row['yields'],
                    'url': row['url'],
                    'image_url': row['image_url'],
                    'generated_caption': generated_title
                }
                results.append(recipe)
            
            return results
            
        except Exception as e:
            logger.error(f"Error in search: {e}")
            return []

# Initialize the retriever
retriever = None

def initialize_retriever():
    """Initialize the recipe retriever (called on startup)"""
    global retriever
    try:
        retriever = RecipeRetriever()
        logger.info("Recipe retriever initialized successfully")
    except Exception as e:
        logger.error(f"Failed to initialize retriever: {e}")
        raise

import re
from openai import OpenAI

class GenerationPipeline:
    def __init__(self, device=None):
        logger.info("[GenerationPipeline] Initializing generation pipeline...")
        self.device = device or (torch.device("cuda" if torch.cuda.is_available() else "cpu"))
        self.model_id = "Salesforce/blip-image-captioning-base"
        try:
            self.blip_model = BlipForConditionalGeneration.from_pretrained(self.model_id).to(self.device)
            self.blip_processor = BlipProcessor.from_pretrained(self.model_id)
            logger.info("[GenerationPipeline] BLIP model and processor loaded successfully.")
        except Exception as e:
            logger.error(f"[GenerationPipeline] Failed to load BLIP model: {e}")
            self.blip_model, self.blip_processor = None, None
        # Load OpenRouter API key from environment variable
        self.llm_api_key = os.environ.get('OPENROUTER_API_KEY')
        if not self.llm_api_key:
            logger.error("[GenerationPipeline] OpenRouter API key not found in environment variable 'OPENROUTER_API_KEY'. LLM recipe generation will not work.")
        else:
            logger.info("[GenerationPipeline] OpenRouter API key loaded from environment.")
        self.llm_model = "qwen/qwen-2.5-72b-instruct:free"

    def generate_image_caption(self, image):
        logger.info("[GenerationPipeline] Generating image caption...")
        try:
            if isinstance(image, str):
                image = Image.open(image).convert("RGB")
            else:
                image = image.convert("RGB")
        except Exception as e:
            logger.error(f"[GenerationPipeline] Error loading image: {e}")
            return f"Error loading image: {e}"
        inputs = self.blip_processor(images=image, return_tensors="pt").to(self.device)
        pixel_values = inputs.pixel_values
        generated_ids = self.blip_model.generate(pixel_values=pixel_values, max_length=50)
        generated_caption = self.blip_processor.batch_decode(generated_ids, skip_special_tokens=True)[0].strip()
        logger.info(f"[GenerationPipeline] Generated caption: {generated_caption}")
        return generated_caption

    def generate_recipe_from_llm(self, caption):
        logger.info(f"[GenerationPipeline] Generating recipe from LLM for caption: {caption}")
        prompt = f"""You are an expert recipe writing assistant who creates simple, clear, and correctly formatted recipes.\n\nHere is an example of a perfect recipe:\n###\nDish Description: \"a fresh garden salad with tomatoes, cucumbers, and a light vinaigrette\"\n\nRECIPE:\nTitle: Simple Garden Salad\n\nIngredients:\n- 1 head of romaine lettuce, chopped\n- 1 cup cherry tomatoes, halved\n- 1 cucumber, sliced\n- 1/4 cup red onion, thinly sliced\n- 2 tablespoons olive oil\n- 1 tablespoon red wine vinegar\n- Salt and pepper to taste\n\nInstructions:\n1. In a large bowl, combine the lettuce, tomatoes, cucumber, and red onion.\n2. In a small bowl, whisk together the olive oil, red wine vinegar, salt, and pepper.\n3. Pour the dressing over the salad and toss to combine.\n4. Serve immediately.\n###\n\nNow, based on the dish description below, generate a new recipe following the exact same format.\n\nDish Description: \"{caption}\"\n\nRECIPE:\n"""
        try:
            if not self.llm_api_key:
                logger.error("[GenerationPipeline] OpenRouter API key not set. Cannot call LLM.")
                return "Error: OpenRouter API key not set."
            client = OpenAI(
                base_url="https://openrouter.ai/api/v1",
                api_key=self.llm_api_key,
            )
            response = client.chat.completions.create(
                model=self.llm_model,
                messages=[{"role": "user", "content": prompt}],
                temperature=0.7,
            )
            recipe_text = response.choices[0].message.content
            logger.info("[GenerationPipeline] LLM recipe generation successful.")
            return recipe_text.strip() if recipe_text else "No recipe generated."
        except Exception as e:
            logger.error(f"[GenerationPipeline] Error calling OpenRouter API: {e}")
            return f"Error calling OpenRouter API: {e}"

    def parse_recipe(self, raw_recipe_text):
        logger.info("[GenerationPipeline] Parsing recipe text...")
        if not raw_recipe_text:
            logger.error("[GenerationPipeline] No recipe text to parse.")
            return None
        recipe = {"title": "Untitled Recipe", "ingredients": [], "instructions": []}
        try:
            title_search = re.search(r"Title:\s*(.*)", raw_recipe_text, re.IGNORECASE)
            if title_search:
                recipe["title"] = title_search.group(1).strip()
                raw_recipe_text = raw_recipe_text[title_search.end():]
            else:
                lines = raw_recipe_text.strip().split('\n')
                if lines:
                    recipe["title"] = lines[0].strip()
                    raw_recipe_text = '\n'.join(lines[1:])
            parts = re.split(r"Instructions:", raw_recipe_text, flags=re.IGNORECASE)
            ingredients_block = ""
            instructions_block = ""
            if len(parts) == 2:
                ingredients_block = parts[0]
                instructions_block = parts[1]
            else:
                ingredients_block = raw_recipe_text
            ingredients_header_match = re.search(r"Ingredients:", ingredients_block, re.IGNORECASE)
            if ingredients_header_match:
                ingredients_list_str = ingredients_block[ingredients_header_match.end():]
                ingredients = [line.strip() for line in ingredients_list_str.strip().split('\n') if line.strip() and len(line.strip()) > 2]
                recipe["ingredients"] = [re.sub(r"^[-\*]\s*", "", ing).strip() for ing in ingredients]
            if instructions_block:
                instructions = [line.strip() for line in instructions_block.strip().split('\n') if line.strip() and len(line.strip()) > 5]
                recipe["instructions"] = [re.sub(r"^\d+\.\s*", "", inst).strip() for inst in instructions]
            logger.info("[GenerationPipeline] Recipe parsing successful.")
            return recipe
        except Exception as e:
            logger.error(f"[GenerationPipeline] An error occurred during parsing: {e}")
            return None

    def generate_recipe(self, image):
        logger.info("[GenerationPipeline] Starting full generation pipeline...")
        caption = self.generate_image_caption(image)
        recipe_text = self.generate_recipe_from_llm(caption)
        structured_recipe = self.parse_recipe(recipe_text)
        logger.info("[GenerationPipeline] Full generation pipeline complete.")
        return caption, structured_recipe, recipe_text

# Initialize the generation pipeline
llm_pipeline = GenerationPipeline()

@app.route('/', methods=['GET'])
def root():
    """Root endpoint with API information"""
    logger.info("Root endpoint accessed")
    return jsonify({
        'message': 'RecipeVision API',
        'version': '1.0.0',
        'endpoint': '/api/generate-recipe',
        'status': 'running'
    })

@app.route('/test', methods=['GET'])
def test():
    """Test endpoint to verify connection"""
    logger.info("Test endpoint accessed")
    return jsonify({
        'success': True,
        'message': 'Backend is running and accessible',
        'timestamp': str(datetime.now())
    })

@app.route('/api/generate-recipe', methods=['POST'])
def generate_recipe():
    """
    Generate recipe recommendations from an uploaded image.
    
    Expected request format:
    {
        "image": "base64_encoded_image_data",
        "k": 5,  # optional, number of results
        "alpha": 0.5  # optional, image weight (0-1)
    }
    """
    logger.info("Received recipe generation request")
    logger.info(f"Request headers: {dict(request.headers)}")
    
    try:
        # Check if retriever is initialized
        if retriever is None:
            logger.error("Retriever not initialized")
            return jsonify({'error': 'Recipe retriever not initialized'}), 500
        
        # Get request data
        data = request.get_json()
        logger.info(f"Request data keys: {list(data.keys()) if data else 'None'}")
        if not data or 'image' not in data:
            logger.error("Missing image data in request")
            return jsonify({'error': 'Image data is required'}), 400
        
        # Extract parameters
        image_data = data['image']
        k = data.get('k', 5)
        alpha = data.get('alpha', 0.5)
        
        # Validate parameters
        if not (1 <= k <= 20):
            return jsonify({'error': 'k must be between 1 and 20'}), 400
        if not (0 <= alpha <= 1):
            return jsonify({'error': 'alpha must be between 0 and 1'}), 400
        
        # Decode base64 image
        try:
            # Remove data URI prefix if present
            if image_data.startswith('data:image'):
                image_data = image_data.split(',')[1]
            
            image_bytes = base64.b64decode(image_data)
            image = Image.open(io.BytesIO(image_bytes))

            is_food = retriever.is_food_image(image)
            if not is_food:
                logger.info("[FoodCheck] Endpoint decision: NON-FOOD -> returning 400")
                return jsonify({'error': 'Image is not food'}), 400
            else:
                logger.info("[FoodCheck] Endpoint decision: FOOD -> proceeding with search")
            
        except Exception as e:
            logger.error(f"Error decoding image: {e}")
            return jsonify({'error': 'Invalid image data'}), 400
        
        # Generate recipe recommendations
        logger.info(f"Processing image with k={k}, alpha={alpha}")
        results = retriever.search_with_generated_title(image, k=k, alpha=alpha)
        
        return jsonify({
            'success': True,
            'recipes': results,
            'count': len(results)
        })
        
    except Exception as e:
        logger.error(f"Error in generate_recipe: {e}")
        return jsonify({'error': 'Internal server error'}), 500

@app.route('/api/generate-recipe-llm', methods=['POST'])
def generate_recipe_llm():
    """
    Generate a recipe from an uploaded image using the BLIP captioning and LLM pipeline.
    Expected request format:
    {
        "image": "base64_encoded_image_data"
    }
    """
    logger.info("Received LLM recipe generation request")
    try:
        if llm_pipeline.blip_model is None or llm_pipeline.blip_processor is None:
            logger.error("BLIP model not initialized")
            return jsonify({'error': 'BLIP model not initialized'}), 500
        data = request.get_json()
        if not data or 'image' not in data:
            logger.error("Missing image data in request")
            return jsonify({'error': 'Image data is required'}), 400
        image_data = data['image']
        # Remove data URI prefix if present
        if image_data.startswith('data:image'):
            image_data = image_data.split(',')[1]
        image_bytes = base64.b64decode(image_data)
        image = Image.open(io.BytesIO(image_bytes))

        is_food = retriever.is_food_image(image)
        if not is_food:
            logger.info("[FoodCheck] Endpoint decision (LLM): NON-FOOD -> returning 400")
            return jsonify({'error': 'Image is not food'}), 400
        else:
            logger.info("[FoodCheck] Endpoint decision (LLM): FOOD -> proceeding with generation")

        caption, structured_recipe, recipe_text = llm_pipeline.generate_recipe(image)
        if not structured_recipe:
            return jsonify({'error': 'Failed to parse recipe', 'raw': recipe_text}), 500
        return jsonify({'success': True, 'caption': caption, 'recipe': structured_recipe})
    except Exception as e:
        logger.error(f"Error in generate_recipe_llm: {e}")
        return jsonify({'error': 'Internal server error'}), 500

if __name__ == '__main__':
    with app.app_context():
        db.create_all()
    # Initialize the retriever on startup
    logger.info("Starting RecipeVision API...")
    initialize_retriever()
    
    # Run the Flask app
    app.run(host='0.0.0.0', port=5000, debug=False) 