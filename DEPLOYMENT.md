# 🚀 Deployment Guide for 3D Word Cloud Application

## 📋 Prerequisites for Deployment

### Backend Requirements
- **Python 3.8+**
- **pip** package manager
- **Internet access** for web scraping

### Frontend Requirements
- **Node.js 16+**
- **npm** package manager

## 🏗️ Production Build Instructions

### 1. Backend Deployment

#### Option A: Local/Development Server
```bash
cd "Cherry Backend Project "
pip install -r requirements.txt
python main.py
# Server runs on http://localhost:8000
```

#### Option B: Production with Gunicorn (Recommended)
```bash
cd "Cherry Backend Project "
pip install gunicorn
gunicorn main:app -w 4 -k uvicorn.workers.UvicornWorker --bind 0.0.0.0:8000
```

#### Option C: Docker Deployment
```dockerfile
# Dockerfile for backend
FROM python:3.9-slim

WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt

COPY . .
EXPOSE 8000
CMD ["python", "main.py"]
```

### 2. Frontend Deployment

#### Build for Production
```bash
cd "Cherry Front end Project"
npm run build
```

#### Option A: Serve Static Files (Simple)
```bash
cd "Cherry Front end Project"
npx serve dist -l 3000
```

#### Option B: Nginx Configuration
```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        root /path/to/Cherry Front end Project/dist;
        try_files $uri $uri/ /index.html;
    }

    location /api {
        proxy_pass http://localhost:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

#### Option C: Docker Deployment
```dockerfile
# Dockerfile for frontend
FROM node:18-alpine as build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

## 🌐 Full-Stack Deployment Options

### Option 1: Heroku (Easiest)
1. **Backend**: Deploy to Heroku with Python buildpack
2. **Frontend**: Deploy to Heroku with Node.js buildpack
3. **Update frontend** to use production backend URL

### Option 2: DigitalOcean App Platform
1. **Backend**: Deploy as API service
2. **Frontend**: Deploy as static site
3. **Configure CORS** for production domains

### Option 3: AWS
1. **Backend**: Deploy to Elastic Beanstalk or ECS
2. **Frontend**: Deploy to S3 + CloudFront
3. **API Gateway**: For backend API routing

### Option 4: Vercel + Railway
1. **Backend**: Deploy to Railway
2. **Frontend**: Deploy to Vercel
3. **Environment Variables**: Configure API URLs

## 🔧 Environment Configuration

### Backend Environment Variables
```bash
# .env file
CORS_ORIGINS=https://your-frontend-domain.com,https://localhost:3000
DEBUG=false
```

### Frontend Environment Variables
```bash
# .env.production
VITE_API_BASE_URL=https://your-backend-api.com
```

## 🚀 Quick Deployment Checklist

- [ ] Backend dependencies installed
- [ ] Frontend dependencies installed
- [ ] CORS configured for production domains
- [ ] Environment variables set
- [ ] SSL certificates configured
- [ ] Domain names configured
- [ ] Monitoring/logging set up
- [ ] Backup strategy in place

## 🔍 Testing Deployment

### Health Checks
```bash
# Backend health
curl https://your-backend-api.com/health

# Frontend loading
curl https://your-frontend-domain.com
```

### API Integration Test
```bash
curl -X POST "https://your-backend-api.com/analyze" \
  -H "Content-Type: application/json" \
  -d '{"url": "https://example.com/article"}'
```

## 📊 Performance Optimization

### Backend Optimizations
- Use connection pooling for requests
- Implement caching (Redis/Memcached)
- Add rate limiting
- Use async processing for heavy tasks

### Frontend Optimizations
- Enable gzip compression
- Use CDN for static assets
- Implement lazy loading
- Add service worker for caching

## 🛡️ Security Considerations

- Enable HTTPS everywhere
- Implement API authentication
- Add rate limiting
- Sanitize user inputs
- Use environment variables for secrets
- Regular security updates

## 📞 Support

If you encounter issues during deployment:
1. Check server logs
2. Verify network connectivity
3. Test API endpoints individually
4. Check CORS configuration
5. Validate environment variables