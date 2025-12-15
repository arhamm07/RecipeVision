# RecipeVision Setup Guide

This guide provides step-by-step instructions for setting up and running the RecipeVision application locally.

## 📋 Prerequisites

- **Node.js**: 18.0 or later
- **Python**: 3.8 or later
- **Git**: For cloning the repository

## 🚀 Quick Start

### 1. Frontend Setup (Next.js)

```bash
# Navigate to frontend directory
cd Frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

The frontend will be available at `http://localhost:9002`

### 2. Backend Setup (Flask)

```bash
# Navigate to backend directory
cd Backend

# Create Python virtual environment
python3 -m venv recipevision_env

# Activate virtual environment
# On Linux/Mac:
source recipevision_env/bin/activate
# On Windows:
# recipevision_env\Scripts\activate

# Install dependencies
pip install --break-system-packages flask==3.0.0 flask-cors==4.0.0 PyJWT flask-sqlalchemy python-dotenv

# Create environment file
echo "JWT_SECRET_KEY=recipevision-super-secret-key-for-development-only" > .env
echo "SECRET_KEY=recipevision-secret-key-for-flask" >> .env
echo "FLASK_ENV=development" >> .env

# Start the backend server
python simple_main.py
```

The backend API will be available at `http://localhost:5000`

### 3. Access the Application

1. Open your browser to `http://localhost:9002`
2. The frontend will connect to the backend API at `http://localhost:5000`
3. You can now test the application features!

## 🔧 Detailed Setup

### Environment Configuration

#### Backend Environment Variables (.env file)

Create a `.env` file in the Backend directory with the following content:

```env
JWT_SECRET_KEY=recipevision-super-secret-key-for-development-only
SECRET_KEY=recipevision-secret-key-for-flask
FLASK_ENV=development
```

#### Frontend Environment Variables

The frontend expects the backend API to be available at `http://localhost:5000`. No additional configuration is needed for basic setup.

### Backend File Structure

- `simple_main.py`: Simplified Flask application with mock ML functionality
- `main.py`: Full-featured Flask application with ML models (requires additional dependencies)
- `instance/`: SQLite database directory (created automatically)

### Frontend File Structure

- `src/app/`: Next.js app router pages and layouts
- `src/components/`: Reusable UI components
- `src/hooks/`: Custom React hooks
- `src/lib/`: Utility functions and API client

## 🧪 Testing the Setup

### Backend API Testing

```bash
# Test backend health
curl http://localhost:5000/test

# Test user registration
curl -X POST http://localhost:5000/api/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"test123"}'

# Test user login
curl -X POST http://localhost:5000/api/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"test123"}'
```

### Frontend Testing

1. Open `http://localhost:9002` in your browser
2. The landing page should load without errors
3. Check the browser console for any JavaScript errors

## 📡 API Endpoints

The backend provides the following REST API endpoints:

### Authentication
- `POST /api/register` - User registration
- `POST /api/login` - User login

### Recipe Generation (Mock)
- `POST /api/generate-recipe` - Generate recipe recommendations from image
- `POST /api/generate-recipe-llm` - Generate recipe using LLM (mock)

### Chat Management
- `GET /api/chats` - Get user's chat history (requires authentication)
- `POST /api/chats` - Save chat and recipes (requires authentication)
- `DELETE /api/chats/{id}` - Delete chat (requires authentication)

### Utility
- `GET /` - API information
- `GET /test` - Health check

## ⚠️ Current Status

### ✅ Working Features

- **Frontend**: Next.js application with landing page and responsive UI
- **Backend**: Flask API with authentication and basic recipe generation
- **Database**: SQLite database with User, Chat, and Recipe models
- **CORS**: Cross-origin resource sharing configured
- **JWT Authentication**: Secure token-based authentication

### 🔄 Mock Functionality

The current setup uses mock implementations for:

- **ML Models**: Instead of loading heavy ML models (CLIP, BLIP, FAISS), the backend returns mock recipe data
- **Image Processing**: Images are accepted but not actually processed by ML models
- **Recipe Generation**: Static recipe examples are returned

### 🔮 Full ML Setup (Optional)

To enable full ML functionality, you would need to:

1. **Install ML Dependencies**:
   ```bash
   pip install torch transformers sentence-transformers faiss-cpu pandas numpy Pillow tqdm tensorflow openai
   ```

2. **Download Pre-trained Models**: 
   - CLIP model for image embeddings
   - BLIP model for image captioning
   - FAISS indices for similarity search
   - Preprocessed recipes dataset

3. **Configure API Keys**:
   - Set `OPENROUTER_API_KEY` in `.env` for LLM recipe generation

4. **Use Main Application**:
   ```bash
   python main.py  # Instead of simple_main.py
   ```

## 🐛 Troubleshooting

### Common Issues

1. **"Module not found" errors**:
   - Ensure virtual environment is activated
   - Check that all dependencies are installed

2. **CORS errors**:
   - Verify backend is running on port 5000
   - Check CORS configuration in Flask app

3. **Database errors**:
   - Ensure proper file permissions for SQLite database
   - Delete `instance/` directory to reset database if needed

4. **Frontend build errors**:
   - Clear Next.js cache: `rm -rf .next`
   - Reinstall dependencies: `npm install`

### Development Tips

- Use `npm run dev` for frontend development with hot reload
- Backend runs in debug mode with auto-reload on code changes
- Check `backend.log` file for backend application logs
- Monitor browser console for frontend errors

## 🎯 Next Steps

1. **Test User Registration/Login**: Create an account and log in
2. **Upload Images**: Test the image upload functionality (mock mode)
3. **View Recipes**: Browse the mock recipe results
4. **Explore UI**: Navigate through the interface components

The application is now ready for development and testing!