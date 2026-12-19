# RecipeVision Backend API

This is the Flask API backend for RecipeVision, an AI-powered recipe recommendation system.

## Features

- **Image-to-Recipe Generation**: Upload food images and get personalized recipe recommendations
- **Hybrid Search**: Combines image embeddings with AI-generated captions for better results
- **Recipe Database**: Access to 35,672 pre-processed recipes
- **RESTful API**: Clean JSON endpoints for frontend integration

## Setup

### Prerequisites

- Python 3.10 or 3.11 recommended
- CUDA-compatible GPU (optional, for faster processing)

### Installation

1. Install dependencies:
```bash
pip install -r requirements.txt
```

2. Ensure you have the required data files:
   - `assets/pre_processed_recipes.csv` - Recipe database
   - `assets/indexes/text_index.faiss` - FAISS index for text search
   - `assets/model/mobilenetv2_food_not_food.h5` and `assets/food_keywords.json` for image validation

   The CSV must use the same row order as the FAISS index. Original training images are unnecessary. When available, the API memory-maps `assets/embeddings/text_embeddings.npy` to rerank up to 100 FAISS candidates using full-precision squared L2 distances. Keep the embeddings, CSV and index in the same row order. Without compatible embeddings, retrieval uses FAISS ranking alone.

3. Configure `.env`. Set `OPENROUTER_API_KEY` for LLM generation and optionally override `OPENROUTER_MODEL` (default `openrouter/free` selects an available free model). Set a stable random `SECRET_KEY` for JWT signing across restarts and workers. Without it, each process generates its own key. Generate a key with `python -c "import secrets; print(secrets.token_hex(32))"`. Keep the file private.

### Dependency groups

Run these commands from the project root. The default `requirements.txt` includes the web and ML runtime. Install additional groups only for the workflows you use.

| Workflow | Command |
| --- | --- |
| Mocked tests and linting | `python -m pip install -r requirements/dev.txt` |
| Training and preprocessing | `python -m pip install -r requirements/notebooks.txt` |
| Optional desktop client | `python -m pip install -r requirements/desktop.txt` |

The desktop client starts with `python app.py` and requires Tkinter. The notebooks use the project root as their working directory. Run their setup cells before reading or writing files under `assets/`. Training can overwrite model and index files. Keep the original training inputs separate.

### Running the API

```bash
python main.py
```

The API will start on `http://localhost:5000`

## API Endpoints

### Root Endpoint
```
GET /
```
Returns API information and available endpoint.

**Response:**
```json
{
  "message": "RecipeVision API",
  "version": "1.0.0",
  "endpoint": "/api/generate-recipe",
  "status": "running"
}
```

### Generate Recipe from Image
```
POST /api/generate-recipe
```

**Request Body:**
```json
{
  "image": "base64_encoded_image_data",
  "k": 5,
  "alpha": 0.5
}
```

**Parameters:**
- `image` (required): Base64 encoded image data
- `k` (optional): Number of results (1-20, default: 5)
- `alpha` (optional): Image weight for hybrid search (0-1, default: 0.5)

**Response:**
```json
{
  "success": true,
  "recipes": [
    {
      "title": "Recipe Title",
      "ingredients": ["Ingredient"],
      "instructions": ["Step one"],
      "total_time": 30.0,
      "yields": "4 servings",
      "url": "https://example.com/recipe",
      "image_url": "https://example.com/image.jpg",
      "generated_caption": "AI-generated description of the image"
    }
  ],
  "count": 1
}
```

## Backend modules

Run commands from the project root. The existing `python main.py` command and port 5000 are unchanged.

- `recipevision/__init__.py` builds the Flask application and initializes SQLite in `instance/recipevision.db`.
- `config.py` defines artifact paths, model names, confidence threshold and runtime settings. Optional environment variables include `LOG_LEVEL` (default `INFO`) and `DATABASE_URL` (default `sqlite:///recipevision.db`).
- `models.py`, `auth.py` and `history.py` handle persistence, registration, login and authenticated chat history.
- `api.py` validates images and dispatches generation requests.
- `vision.py` checks MobileNetV2 confidence and BLIP caption keywords.
- `retrieval.py` combines CLIP embeddings and searches FAISS.
- `llm.py` sends the validated caption to OpenRouter and parses its response.

`POST /api/generate-recipe-llm` accepts the same image field and returns `success`, `caption` and `recipe`. It requires no CLIP model or FAISS index.

Models load on first use and stay in memory per worker. The first request can take longer while weights download. The root and `/test` routes only check HTTP availability. They do not verify model readiness.

## Tests

```bash
python -m unittest discover -s tests -v
```

The tests use an in-memory database and mock model inference and network calls. Run a real food image through each generation route to verify the installed weights and OpenRouter access.

## Local benchmarks

Run each mode in a separate process. The API modes use an in-memory SQLite database. They do not call OpenRouter. Initial retrieval may download model weights.

```bash
python -m tools.benchmark --data
python -m tools.benchmark
python -m tools.benchmark --image /path/to/food.jpg
```

The first command measures CSV loading and formatting. The second times import through the first health check. The third adds one cold retrieval and the median of three warm requests. Linux reports peak process memory, excluding GPU memory.

### Local ML regression tests

With the full runtime installed, run `RV_TEST_ASSETS=1 python -m unittest discover -s tests -v` from the project root. This checks the saved classifier against eager inference and searches the FAISS index using saved text embeddings. It requires `assets/embeddings/text_embeddings.npy` for the index check. The tests use no external APIs.

For live retrieval, BLIP and CLIP need cached weights or network access to Hugging Face. The first classifier call traces a fixed-shape TensorFlow graph for reuse on later requests.

To test local retrieval end to end, run the following from the project root with both models cached.

```bash
HF_HUB_OFFLINE=1 RV_TEST_MODELS=1 RV_TEST_ASSETS=1 python -m unittest discover -s tests -v
```

The optional model test uses the pizza screenshot at `Frontend/originals/intro.png`. It exercises image decoding, classification, captioning, CLIP and FAISS through the Flask test client. It does not contact OpenRouter.

## Local browser access and sessions

The API binds to `127.0.0.1:5000`. The supported browser origins are `http://127.0.0.1:9002` and `http://localhost:9002`. Use the same hostname for both services. POST requests must use JSON. New accounts require a valid email format and a password of 12 to 256 characters. Existing shorter passwords remain usable for sign-in.

Browser login returns an HttpOnly, SameSite=Strict cookie scoped to `/api`. Enable `COOKIE_SECURE=1` only when using HTTPS. CLI logins without browser headers also return a bearer token. Each login is valid for up to 24 hours. The server creates the `login_session` table at startup. Existing users and chats are preserved. Tokens issued before this change require a fresh login.

- `GET /api/session` returns the current email or null.
- `POST /api/logout` with an empty JSON object revokes the session.
- `GET /api/chats/summary` returns up to 20 summaries. Pass the last ID as `?before=ID` for the next page.
- `GET /api/chats/ID` loads one signed-in user's search. `DELETE /api/chats/ID` removes it.
- `POST /api/generate-recipe` accepts guest requests. `POST /api/generate-recipe-llm` requires login and an OpenRouter key. The service sends the caption and recipe prompt to OpenRouter.
- JPEG, PNG and WebP uploads are limited to 4 MiB decoded, 16 million pixels and one frame. JSON requests are limited to 6 MiB.

Request limits apply per client IP, per process, over a rolling minute. The limits are six registrations, twelve logins, twenty generation requests and thirty history saves. Restarting the process clears these counters.
