# 3D Word Cloud Analyzer

An interactive web application that analyzes news articles and visualizes topics as a 3D word cloud using React Three Fiber and Python FastAPI.

## 🚀 Features

- **3D Word Cloud Visualization**: Interactive 3D rendering with React Three Fiber
- **Article Analysis**: Automatic text extraction and topic modeling
- **Real-time Processing**: FastAPI backend with ML/NLP capabilities
- **Responsive Design**: Modern UI with glassmorphism effects
- **Sample Articles**: Pre-loaded URLs for quick testing

## 🏗️ Architecture

### Backend (Python + FastAPI)
- **Web Scraping**: Extracts text content from URLs
- **Text Processing**: Cleans and preprocesses article text
- **Keyword Extraction**: TF-IDF based importance scoring
- **Topic Modeling**: LDA for topic discovery
- **REST API**: Clean endpoints for frontend integration

### Frontend (React + Three.js)
- **3D Visualization**: Spherical word distribution
- **Interactive Controls**: Orbit, zoom, and pan
- **Real-time Updates**: Dynamic word cloud generation
- **Responsive UI**: Mobile-friendly design

## 📋 Prerequisites

- **Python 3.8+**
- **Node.js 16+**
- **npm or yarn**

## 🛠️ Installation & Setup

### Backend Setup

1. **Navigate to backend directory**
   ```bash
   cd backend
   ```

2. **Create virtual environment** (recommended)
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

4. **Start the backend server**
   ```bash
   python main.py
   ```
   Backend will be available at `http://localhost:8000`

### Frontend Setup

1. **Navigate to frontend directory**
   ```bash
   cd frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```
   Frontend will be available at `http://localhost:3000`

## 🎯 Usage

1. **Start both servers** (backend and frontend)
2. **Open** `http://localhost:3000` in your browser
3. **Enter an article URL** or click a sample button
4. **Watch the 3D word cloud** generate and interact with it

## 📁 Project Structure

```
3d-word-cloud-analyzer/
├── backend/                 # Python FastAPI backend
│   ├── main.py             # Main API application
│   ├── requirements.txt    # Python dependencies
│   └── README.md           # Backend documentation
├── frontend/                # React frontend
│   ├── src/
│   │   ├── components/
│   │   │   └── WordCloud3D.jsx
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── README.md
└── README.md               # This file
```

## 🔧 API Endpoints

### Backend API (`http://localhost:8000`)

- **GET /**: Health check
- **POST /analyze**: Analyze article URL
  ```json
  {
    "url": "https://example.com/article"
  }
  ```
- **GET /health**: Service health check

## 🎨 Features in Detail

### 3D Word Cloud
- **Spherical Distribution**: Words positioned in 3D space
- **Size Variation**: Font size based on word importance
- **Color Coding**: Different colors for different topics
- **Interactive**: Hover effects and smooth animations
- **Controls**: Orbit, zoom, and pan functionality

### Text Analysis
- **Content Extraction**: Smart web scraping
- **Stop Word Filtering**: Removes common words
- **TF-IDF Scoring**: Importance-based weighting
- **Topic Modeling**: LDA-based topic discovery
- **Fallback Methods**: Multiple extraction strategies

## 🚀 Deployment

### Backend Deployment
```bash
# Using uvicorn
uvicorn main:app --host 0.0.0.0 --port 8000

# Or with gunicorn for production
gunicorn main:app -w 4 -k uvicorn.workers.UvicornWorker
```

### Frontend Deployment
```bash
# Build for production
npm run build

# Serve static files
npm run preview
```

## 🧪 Testing

### Backend Testing
```bash
# Test API endpoints
curl -X POST "http://localhost:8000/analyze" \
     -H "Content-Type: application/json" \
     -d '{"url": "https://en.wikipedia.org/wiki/Artificial_intelligence"}'
```

### Frontend Testing
- Open browser dev tools
- Check network tab for API calls
- Verify 3D rendering in console

## 🤝 Contributing

1. **Fork** the repository
2. **Create** a feature branch
3. **Make** your changes
4. **Test** thoroughly
5. **Submit** a pull request

## 📝 License

This project is open source and available under the [MIT License](LICENSE).

## 🙏 Acknowledgments

- **React Three Fiber**: For making 3D in React simple
- **Three.js**: Powerful 3D graphics library
- **FastAPI**: Modern Python web framework
- **Scikit-learn**: Machine learning toolkit