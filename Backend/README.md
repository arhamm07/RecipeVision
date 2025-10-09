# RecipeVision Backend API

This is the Flask API backend for RecipeVision, an AI-powered recipe recommendation system.

## Features

- **Image-to-Recipe Generation**: Upload food images and get personalized recipe recommendations
- **Hybrid Search**: Combines image embeddings with AI-generated captions for better results
- **Recipe Database**: Access to 35,672 pre-processed recipes
- **RESTful API**: Clean JSON endpoints for frontend integration

## Setup

### Prerequisites

- Python 3.8+
- CUDA-compatible GPU (optional, for faster processing)

### Installation

1. Install dependencies:
```bash
pip install -r requirements.txt
```

2. Ensure you have the required data files:
   - `pre_processed_recipes.csv` - Recipe database
   - `indexes/text_index.faiss` - FAISS index for text search
   - `embeddings/` directory with embeddings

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
      "ingredients": "Ingredient list",
      "instructions": "Step-by-step instructions",
      "total_time": 30.0,
      "yields": "4 servings",
      "url": "https://example.com/recipe",
      "image_url": "https://example.com/image.jpg",
      "generated_caption": "AI-generated description of the image"
    }
  ],
  "count": 5
}
```

## Workflow

The API follows this workflow for image-to-recipe generation:

1. **Image Upload**: Receives base64 encoded image from frontend
2. **Caption Generation**: Uses BLIP model to generate text description
3. **Hybrid Embedding**: Combines image and text embeddings with weighted average
4. **Similarity Search**: Searches FAISS index for similar recipes
5. **Result Formatting**: Returns formatted recipe recommendations

## Testing

Test the API using curl:

```bash
# Test root endpoint
curl http://localhost:5000/

# Test recipe generation (with base64 image)
curl -X POST http://localhost:5000/api/generate-recipe \
  -H "Content-Type: application/json" \
  -d '{"image": "base64_encoded_image", "k": 3}'
```

## Error Handling

The API includes comprehensive error handling:

- **400 Bad Request**: Invalid parameters or missing required fields
- **500 Internal Server Error**: Server-side processing errors
- **JSON Validation**: Proper request/response format validation

## CORS Support

The API includes CORS support for frontend integration. All endpoints are accessible from web applications.

## Performance Notes

- **GPU Acceleration**: Uses CUDA if available for faster processing
- **Batch Processing**: Efficient batch processing for embeddings
- **Memory Management**: Optimized for large recipe database
- **Caching**: FAISS indices provide fast similarity search

## Architecture

- **Flask**: Web framework for API endpoints
- **PyTorch**: Deep learning models (CLIP, BLIP)
- **FAISS**: Efficient similarity search
- **Pandas**: Data manipulation and storage
- **PIL**: Image processing

## Development

For development, you can run the API with debug mode:

```bash
export FLASK_ENV=development
python main.py
```

The API will automatically reload on code changes. 