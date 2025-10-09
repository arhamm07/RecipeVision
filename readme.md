# 🍳 RecipeVision

**Turn your food photos into delicious recipes with the power of AI**

[![Next.js](https://img.shields.io/badge/Next.js-15.3.3-black)](https://nextjs.org/)
[![Flask](https://img.shields.io/badge/Flask-3.0.0-blue)](https://flask.palletsprojects.com/)
[![PyTorch](https://img.shields.io/badge/PyTorch-2.0+-red)](https://pytorch.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-blue)](https://www.typescriptlang.org/)
[![License](https://img.shields.io/badge/License-MIT-green)](LICENSE)

RecipeVision is an AI-powered web application that transforms your food images into complete, personalized recipes. Simply upload a photo of a dish or ingredients, and our advanced computer vision models will generate detailed cooking instructions, ingredient lists, and nutritional information.

## ✨ Features

### 🤖 AI-Powered Recipe Generation
- **Image-to-Recipe**: Upload any food image and get instant recipe recommendations
- **Hybrid Search**: Combines CLIP image embeddings with BLIP-generated captions for accurate results
- **Smart Recognition**: Identifies ingredients, cooking methods, and dish types automatically
- **Personalized Results**: Adjustable parameters for recipe complexity and variety

### 👤 User Experience
- **User Authentication**: Secure JWT-based login and registration system
- **Recipe History**: Save and organize your generated recipes
- **Responsive Design**: Beautiful, modern UI that works on all devices
- **Dark Theme**: Eye-friendly interface with subtle green accents
- **Real-time Processing**: Fast recipe generation with loading animations

### 🔧 Technical Features
- **RESTful API**: Clean, documented endpoints for all functionality
- **Database Integration**: SQLite database for user data and recipe storage
- **CORS Support**: Cross-origin resource sharing for seamless frontend-backend communication
- **Error Handling**: Comprehensive error management and user feedback
- **Performance Optimized**: FAISS indexing for lightning-fast similarity search

## 🏗️ Architecture

```
RecipeVision/
├── Frontend/          # Next.js 15 web application
│   ├── src/
│   │   ├── app/       # App router pages and layouts
│   │   ├── components/# Reusable UI components
│   │   ├── hooks/     # Custom React hooks
│   │   └── lib/       # Utility functions and API client
│   └── docs/          # Frontend documentation
└── Backend/           # Flask API server
    ├── main.py        # Main Flask application
    ├── app.py         # Alternative entry point
    ├── requirements.txt# Python dependencies
    └── *.ipynb        # Jupyter notebooks for ML experiments
```

### Technology Stack

**Frontend:**
- **Framework**: Next.js 15 with TypeScript
- **Styling**: Tailwind CSS with custom animations
- **UI Components**: Radix UI primitives with shadcn/ui
- **State Management**: React hooks with custom state management
- **Authentication**: JWT tokens with secure storage

**Backend:**
- **Framework**: Flask 3.0 with Python
- **Database**: SQLite with SQLAlchemy ORM
- **AI Models**: 
  - BLIP (Image Captioning)
  - CLIP via SentenceTransformer (Embeddings)
  - FAISS (Similarity Search)
- **Authentication**: JWT tokens with password hashing
- **Image Processing**: PIL (Python Imaging Library)

**AI/ML Components:**
- **Image Understanding**: BLIP for generating natural language descriptions
- **Semantic Search**: CLIP embeddings for finding similar recipes
- **Hybrid Approach**: Combines visual and textual features for better accuracy
- **Recipe Database**: 35,672+ pre-processed recipes with embeddings

## 🚀 Getting Started

### Prerequisites

- **Node.js**: 18.0 or later
- **Python**: 3.8 or later
- **Git**: For cloning the repository
- **CUDA GPU**: Optional, for faster AI processing

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/RecipeVision.git
   cd RecipeVision
   ```

2. **Set up the Backend**
   ```bash
   cd Backend
   pip install -r requirements.txt
   
   # Download required model files and data
   # Ensure you have:
   # - pre_processed_recipes.csv
   # - indexes/text_index.faiss
   # - embeddings/ directory
   ```

3. **Set up the Frontend**
   ```bash
   cd ../Frontend
   npm install
   ```

4. **Environment Configuration**
   
   Create a `.env` file in the Backend directory:
   ```env
   FLASK_ENV=development
   SECRET_KEY=your-secret-key-here
   ```

### Running the Application

1. **Start the Backend Server**
   ```bash
   cd Backend
   python main.py
   ```
   The API will be available at `http://localhost:5000`

2. **Start the Frontend Development Server**
   ```bash
   cd Frontend
   npm run dev
   ```
   The web application will be available at `http://localhost:9002`

3. **Access the Application**
   - Open your browser to `http://localhost:9002`
   - Create an account or log in
   - Upload a food image and get your recipe!

## 📖 Usage

### Basic Workflow

1. **Sign Up/Login**: Create an account or log in to access the full features
2. **Upload Image**: Click the upload area and select a food image
3. **Adjust Parameters** (Optional):
   - `k`: Number of recipe results (1-20, default: 5)
   - `alpha`: Image vs text weight (0-1, default: 0.5)
4. **Generate Recipe**: Click "Generate Recipe" and wait for AI processing
5. **View Results**: Browse through generated recipes with ingredients and instructions
6. **Save Recipe**: Save interesting recipes to your personal collection

### API Usage

The backend provides a RESTful API that can be used independently:

```bash
# Generate recipe from image
curl -X POST http://localhost:5000/api/generate-recipe \
  -H "Content-Type: application/json" \
  -d '{
    "image": "base64_encoded_image_data",
    "k": 5,
    "alpha": 0.5
  }'
```

For detailed API documentation, see [Backend/README.md](Backend/README.md).

## 🔧 Development

### Project Structure

**Frontend Components:**
- `src/app/`: Next.js app router pages
- `src/components/ui/`: Reusable UI components
- `src/components/`: Feature-specific components
- `src/hooks/`: Custom React hooks for state management
- `src/lib/`: Utility functions and API client

**Backend Structure:**
- `main.py`: Main Flask application with all endpoints
- `models/`: Database models (User, Chat, Recipe)
- `*.ipynb`: Jupyter notebooks for AI experimentation

### Development Commands

**Frontend:**
```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run lint         # Run ESLint
npm run typecheck    # Type check with TypeScript
```

**Backend:**
```bash
python main.py       # Start Flask development server
python test.py       # Run backend tests
```

### Adding New Features

1. **Frontend**: Create components in `src/components/`, add pages to `src/app/`
2. **Backend**: Add endpoints to `main.py`, update database models as needed
3. **AI Models**: Experiment in Jupyter notebooks, integrate successful approaches

## 🤝 Contributing

We welcome contributions! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

### Development Guidelines

- Follow TypeScript best practices for frontend code
- Use Python type hints and follow PEP 8 for backend code
- Write meaningful commit messages
- Add tests for new functionality
- Update documentation for API changes

## 🐛 Troubleshooting

### Common Issues

**"Module not found" errors:**
- Ensure all dependencies are installed: `pip install -r requirements.txt` and `npm install`

**CORS errors:**
- Check that the backend server is running on the correct port (5000)
- Verify CORS configuration in `main.py`

**AI model loading issues:**
- Ensure you have sufficient RAM (8GB+ recommended)
- Check that PyTorch is properly installed with CUDA support (if using GPU)

**Database errors:**
- Delete the `instance/` directory to reset the database
- Ensure proper file permissions for SQLite database creation

### Performance Tips

- Use a CUDA-compatible GPU for faster AI processing
- Ensure sufficient RAM for loading AI models
- Use smaller images (< 2MB) for faster upload and processing

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Hugging Face** for providing the BLIP and CLIP models
- **OpenAI** for inspiration in AI application development
- **Salesforce** for the BLIP model architecture
- **Recipe datasets** from various open-source cooking communities
- **shadcn/ui** for the beautiful UI component library

## 📞 Support

If you encounter any issues or have questions:

1. Check the [troubleshooting section](#-troubleshooting)
2. Look through [existing issues](https://github.com/yourusername/RecipeVision/issues)
3. Create a new issue with detailed information about your problem

---

**Made with ❤️ and 🤖 by the RecipeVision Team**

*Transform your cooking experience with the power of artificial intelligence.*