# RecipeVision

RecipeVision turns a photo of a finished dish into recipes you can cook. Search
a local collection of **35,672 recipes** or generate a new recipe from an image
caption with OpenRouter.

[Quick start](#quick-start) · [Project structure](#project-structure) ·
[How it works](#how-it-works) · [Testing](#testing) ·
[Troubleshooting](#troubleshooting)

![RecipeVision home page with the tomato basil spaghetti sample and links to start a search](Frontend/docs/home.webp)

| Kitchen                                                                                                                  | Sign in                                                                                                                 |
| ------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------- |
| [![Photo upload area, recipe search and AI generation controls](Frontend/docs/kitchen.webp)](Frontend/docs/kitchen.webp) | [![RecipeVision sign-in form beside the sample spaghetti dish](Frontend/docs/sign-in.webp)](Frontend/docs/sign-in.webp) |

[View the mobile layout](Frontend/docs/mobile.webp) · [Frontend guide](Frontend/README.md) · [Backend guide](docs/backend.md)

## Features

| Mode               | What you get                                              | Requirements                                                          |
| ------------------ | --------------------------------------------------------- | --------------------------------------------------------------------- |
| **Find recipes**   | Up to 20 matches ranked by the photo and its caption      | Local models and search assets. Guests can search without an API key. |
| **Create with AI** | One recipe with ingredients and step-by-step instructions | A signed-in account, an OpenRouter key and internet access            |

Choose up to six photos, then select one for each search. Open a result to check
off ingredients, follow the instructions, copy the recipe or print it. Signed-in
searches automatically save the selected photo and results to your history. You
can revisit or delete a search from the history panel.

## Quick start

Clone [RecipeVision](https://github.com/arhamm07/RecipeVision) if you do not
already have a local copy. Run backend commands from the repository root and
frontend commands from `Frontend/`.

Use **Python 3.11** and **Node.js 22 or later** with npm. The application runs
on CPU. A compatible GPU is optional.

### 1. Check the model and data files

Verify these paths under [assets](assets) before starting. The classifier is
excluded by the project's Git ignore rules, so a fresh checkout may need a
separate copy of the trained file.

| Path relative to `assets/`           | Purpose                              | Required for              |
| ------------------------------------ | ------------------------------------ | ------------------------- |
| `model/mobilenetv2_food_not_food.h5` | MobileNetV2 food classifier          | Both modes                |
| `food_keywords.json`                 | Food terms used to validate captions | Both modes                |
| `pre_processed_recipes.csv`          | Recipe details in index order        | Local search              |
| `indexes/text_index.faiss`           | Searchable recipe vectors            | Local search              |
| `embeddings/text_embeddings.npy`     | Full-precision vectors for reranking | Optional for local search |

Keep the CSV, FAISS index and optional embeddings in the same row order. The
original training images are unnecessary at runtime. BLIP and CLIP weights
download on first use if they are absent from the local Hugging Face cache.

### 2. Start the API

From the project root, create a virtual environment or activate an existing one.
The following commands use a POSIX shell.

```sh
python3.11 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python main.py
```

Check [http://127.0.0.1:5000/test](http://127.0.0.1:5000/test). This checks the
Flask server. The first recipe request loads the models.

### 3. Start the frontend

Open a second terminal at the project root. The local preview uses Python 3
through the `python` command.

```sh
cd Frontend
npm ci
npm run build
npm start
```

Open [RecipeVision](http://127.0.0.1:9002), choose **Try a sample photo**, then
select **Find recipes**. For development with hot reload, use `npm run dev` in
place of the build and preview commands.

### 4. Configure accounts and AI generation

Local search works without a configuration file. For persistent sessions or AI
generation, set the relevant variables in `.env` and restart Flask. Keep this
file private.

| Variable             | Behavior                                                                |
| -------------------- | ----------------------------------------------------------------------- |
| `SECRET_KEY`         | Signs sessions. Without a stable key, restarting Flask signs users out. |
| `OPENROUTER_API_KEY` | Enables **Create with AI** for signed-in users.                         |
| `OPENROUTER_MODEL`   | Defaults to `openrouter/free`. A different model may incur charges.     |
| `DATABASE_URL`       | Defaults to SQLite at `instance/recipevision.db`.                       |
| `LOG_LEVEL`          | Defaults to `INFO`.                                                     |

Generate a signing key locally with
`python -c "import secrets; print(secrets.token_hex(32))"`. Store the result as
`SECRET_KEY` in the backend environment only.

## Project structure

```text
RecipeVision/
├── main.py                   Flask entry point
├── app.py                    Optional Tkinter desktop client
├── recipevision/
│   ├── __init__.py           Application factory
│   ├── config.py             Model paths and runtime settings
│   ├── api.py                Upload validation and generation routes
│   ├── vision.py             MobileNetV2 classification and BLIP captions
│   ├── retrieval.py          CLIP embeddings, FAISS search and reranking
│   ├── llm.py                OpenRouter client and recipe parser
│   ├── auth.py               Registration, login and session revocation
│   ├── security.py           Origin checks, request limits and headers
│   ├── history.py            Saved searches and paginated summaries
│   └── models.py             SQLAlchemy database models
├── assets/                   Dataset, model, keywords, embeddings and index
├── instance/                 Local SQLite data, created at runtime
├── notebooks/                Preprocessing, training and ML experiments
├── requirements/             Web, ML, development, notebook and desktop groups
├── requirements.txt          Combined API dependencies
├── tests/                    API, security, service and model tests
├── tools/benchmark.py        Startup, data and inference measurements
├── docs/backend.md           Backend guide
└── Frontend/
    ├── src/
    │   ├── app/                  Next.js routes, layouts and CSS
    │   ├── components/           Account, upload, history and recipe views
    │   ├── hooks/use-kitchen.ts  Search, cancellation and saving
    │   └── lib/                  Typed API client and photo preparation
    ├── public/                   Logo and responsive sample images
    ├── docs/                     Interface guide and screenshots
    ├── originals/                Original artwork and model test fixture
    ├── tests/                    API client and preview server tests
    ├── next.config.ts            Static export configuration
    ├── package.json              Frontend dependencies and commands
    └── serve.py                  Local static preview server
```

## How it works

1. **Prepare the photo.** The Next.js frontend resizes the selected image to a
   maximum edge of 1,024 pixels and encodes it as JPEG. The browser submits only
   that image to Flask.
2. **Identify the dish.** MobileNetV2 checks the food classification score. BLIP
   generates a caption, which the backend checks against the food vocabulary.
3. **Find or create a recipe.** Local search combines CLIP image and caption
   vectors, searches FAISS, and optionally reranks up to 100 candidates using
   full-precision embeddings. AI generation sends the caption and a recipe
   prompt to OpenRouter. The photo stays on the local server.
4. **Save the results.** For signed-in users, the application stores the
   prepared photo and recipes in SQLite. The history drawer fetches 20 summaries
   at a time and loads the full search when opened.

In **Search settings**, the result count (`k`) defaults to 5. Photo weight
(`alpha`) defaults to 50%. At 0% the search uses the caption alone. At 100% it
uses the image alone.

### API reference

| Method      | Path                          | Access                           |
| ----------- | ----------------------------- | -------------------------------- |
| GET         | `/test`                       | Public health check              |
| POST        | `/api/generate-recipe`        | Public local search              |
| POST        | `/api/generate-recipe-llm`    | Signed-in AI generation          |
| POST        | `/api/register`, `/api/login` | Public account access            |
| GET         | `/api/session`                | Current email or null            |
| POST        | `/api/logout`                 | Revokes the current session      |
| GET         | `/api/chats/summary`          | Signed-in, paginated history     |
| GET, POST   | `/api/chats`                  | Signed-in, read or save searches |
| GET, DELETE | `/api/chats/<id>`             | Search owner only                |

Browser sessions use revocable HttpOnly cookies. See the
[backend guide](docs/backend.md) for request formats, upload limits, session
settings and rate limits.

## Testing

Run the backend checks from the project root with the virtual environment activated.

```sh
python -m unittest discover -s tests -v
python -m tools.benchmark --data
```

With local assets and cached BLIP and CLIP weights, run the full retrieval tests
and benchmark the included sample. These commands do not call OpenRouter.

```sh
HF_HUB_OFFLINE=1 RV_TEST_ASSETS=1 RV_TEST_MODELS=1 python -m unittest discover 
-s tests -v python -m tools.benchmark --image Frontend/public/pasta-small.webp
```

Run the frontend checks from `Frontend/`. Build before running the Python tests
so the preview handler has exported pages to serve.

```sh
npm run typecheck
npm test
npm run build
python -m unittest discover -s tests -v
```

## Troubleshooting

| Symptom                              | What to check                                                                                                           |
| ------------------------------------ | ----------------------------------------------------------------------------------------------------------------------- |
| The first search is slow             | Allow time for the model downloads and initial inference. Later requests reuse loaded models.                           |
| The dish is rejected                 | Try a wider, well-lit photo showing the complete dish. A tight crop may produce a caption without a food term.          |
| Search returns unrelated recipes     | Verify that the CSV and both vector files came from the same dataset in the same order.                                 |
| AI generation is unavailable         | Check the backend API key, model availability and OpenRouter rate limits. Local search remains available independently. |
| Sign-in does not persist             | Use the same hostname for both services and set a stable `SECRET_KEY` before restarting Flask.                          |
| The preview shows an older interface | Run `npm run build` again and restart `npm start`, or use `npm run dev` while editing.                                  |
