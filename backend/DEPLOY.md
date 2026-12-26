# Backend Deployment to Railway

## Prerequisites
- Railway account (sign up at https://railway.app)
- GitHub repository with the backend code

## Deployment Steps

### 1. Push Backend to GitHub
Make sure your backend code is pushed to your GitHub repository.

### 2. Create New Railway Project
1. Go to https://railway.app
2. Click "Start a New Project"
3. Select "Deploy from GitHub repo"
4. Choose your repository
5. Railway will auto-detect the backend directory

### 3. Configure Railway Service
If Railway doesn't auto-detect the backend directory:
1. Go to Settings
2. Set "Root Directory" to `backend`
3. Railway will automatically use `requirements.txt` and `Procfile`

### 4. Environment Variables (Optional)
No environment variables are required for basic operation.

### 5. Get Your Backend URL
After deployment:
1. Go to Settings > Networking
2. Click "Generate Domain"
3. Copy the URL (e.g., `https://your-app.up.railway.app`)

### 6. Update Frontend
Update the frontend environment variable:
```bash
NEXT_PUBLIC_API_BASE_URL=https://your-app.up.railway.app
```

## Testing
Once deployed, test these endpoints:
- `https://your-app.up.railway.app/` - Health check
- `https://your-app.up.railway.app/api/forecast` - PM2.5 forecast
- `https://your-app.up.railway.app/api/observations` - Historical data

## Notes
- Railway free tier includes 500 hours/month
- The backend includes the trained model and CSV data
- CORS is configured to allow requests from your Vercel frontend
