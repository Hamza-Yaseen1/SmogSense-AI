# Backend Deployment Guide

## 🚂 Recommended: Deploy to Railway

**Follow the detailed Railway deployment guide**: [RAILWAY_DEPLOY.md](./RAILWAY_DEPLOY.md)

Railway is recommended because:
- ✅ 500 hours/month free tier
- ✅ Easy GitHub integration
- ✅ Perfect for FastAPI + ML models
- ✅ No complex configuration needed
- ✅ Files included: `railway.json`, `Procfile`, `requirements.txt`

**Quick Start:**
1. Go to https://railway.app
2. Deploy from GitHub repo
3. Select `SmogSense-AI` repository
4. Set root directory to `backend`
5. Generate domain and get your URL
6. Update Vercel frontend with the Railway URL

---

## 🎨 Alternative: Deploy to Render

Render is another great option with similar benefits.

### Prerequisites
- Render account (sign up at https://render.com)
- GitHub repository with the backend code

## Deployment Steps

### 1. Push Backend to GitHub
Make sure your backend code is pushed to your GitHub repository.

### 2. Create New Web Service on Render
1. Go to https://dashboard.render.com
2. Click "New +" button and select "Web Service"
3. Connect your GitHub repository
4. Select your `SmogSense-AI` repository

### 3. Configure the Web Service
Fill in the following settings:

- **Name**: `smogsense-backend` (or any name you prefer)
- **Region**: Oregon (US West) - closest to your users
- **Branch**: `master`
- **Root Directory**: `backend`
- **Runtime**: Python 3
- **Build Command**: `pip install -r requirements.txt`
- **Start Command**: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
- **Instance Type**: Free

### 4. Environment Variables (Optional)
No environment variables are required for basic operation. The app will work with default settings.

### 5. Deploy
1. Click "Create Web Service"
2. Render will automatically build and deploy your backend
3. Wait for the build to complete (usually 2-5 minutes)

### 6. Get Your Backend URL
After successful deployment:
- Your backend URL will be: `https://smogsense-backend.onrender.com` (or your chosen name)
- Copy this URL

### 7. Update Frontend on Vercel
1. Go to your Vercel project dashboard
2. Settings > Environment Variables
3. Add or update: `NEXT_PUBLIC_API_BASE_URL` = `https://your-backend.onrender.com`
4. Trigger a redeploy of your frontend

## Testing
Once deployed, test these endpoints:
- `https://your-backend.onrender.com/health` - Should return `{"status": "healthy"}`
- `https://your-backend.onrender.com/api/forecast` - PM2.5 forecast data
- `https://your-backend.onrender.com/api/observations` - Historical observations

## Notes
- Render free tier includes 750 hours/month
- Free tier services spin down after 15 minutes of inactivity
- First request after spin-down may take 30-60 seconds (cold start)
- The backend includes the trained ML model and CSV data
- CORS is configured to allow requests from your Vercel frontend

## Troubleshooting
- If build fails, check the logs in Render dashboard
- Make sure `requirements.txt` is complete
- Verify the root directory is set to `backend`
