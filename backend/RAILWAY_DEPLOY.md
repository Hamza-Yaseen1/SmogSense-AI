# 🚂 Deploy SmogSense AI Backend to Railway

## ✅ Prerequisites
- Railway account (sign up at https://railway.app)
- GitHub account with SmogSense-AI repository
- All files already pushed to GitHub (✅ Done)

---

## 📋 Step-by-Step Deployment

### Step 1: Create Railway Account
1. Go to https://railway.app
2. Click **"Login"** or **"Start a New Project"**
3. Sign up/login with your **GitHub account** (recommended)
4. Authorize Railway to access your GitHub repositories

---

### Step 2: Create New Project
1. Click **"New Project"** button
2. Select **"Deploy from GitHub repo"**
3. If this is your first time:
   - Click **"Configure GitHub App"**
   - Select your repositories (allow Railway to access `SmogSense-AI`)
   - Click **"Install & Authorize"**
4. Search for and select **"SmogSense-AI"** repository

---

### Step 3: Configure the Service

Railway should auto-detect your backend. If it shows both frontend and backend:

#### Option A: Deploy Backend Only (Recommended)
1. Railway will show services it detected
2. Look for the **backend** service
3. If it shows multiple services, **remove the frontend** (we only want backend on Railway)
4. Click on the **backend service** card

#### Option B: Manual Configuration
If Railway doesn't auto-detect:
1. After selecting the repo, click **"Add variables"** (skip for now)
2. Click **"Deploy"**
3. Then go to **Settings**:
   - **Root Directory**: `backend`
   - **Build Command**: (leave empty, Railway auto-detects from `requirements.txt`)
   - **Start Command**: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`

---

### Step 4: Wait for Deployment
1. Railway will start building your backend
2. Watch the **build logs** (bottom panel)
3. You should see:
   ```
   Installing Python packages...
   Collecting fastapi
   Collecting uvicorn
   Collecting pandas
   Collecting scikit-learn
   ...
   Build successful!
   Starting service...
   ```
4. Wait 2-5 minutes for first deployment

---

### Step 5: Get Your Backend URL

After deployment succeeds:

1. Click on your **backend service** in Railway dashboard
2. Go to **Settings** tab
3. Scroll to **Networking** section
4. Click **"Generate Domain"**
5. Railway will create a URL like:
   ```
   https://smogsense-ai-production.up.railway.app
   ```
   or
   ```
   https://smogsense-backend-production-xxxx.up.railway.app
   ```
6. **Copy this URL** - you'll need it next!

---

### Step 6: Test Your Backend

Open these URLs in your browser (replace with YOUR Railway URL):

✅ **Health Check**:
```
https://your-app.up.railway.app/health
```
Should return:
```json
{"status": "healthy"}
```

✅ **Forecast Endpoint**:
```
https://your-app.up.railway.app/api/forecast
```
Should return forecast data with PM2.5 prediction

✅ **Observations Endpoint**:
```
https://your-app.up.railway.app/api/observations
```
Should return historical observation data

---

### Step 7: Update Frontend on Vercel

Now connect your frontend to the Railway backend:

1. Go to **Vercel Dashboard**: https://vercel.com/dashboard
2. Click on your **smogsense-ai** project
3. Go to **Settings** > **Environment Variables**
4. Find or add `NEXT_PUBLIC_API_BASE_URL`:
   - **Name**: `NEXT_PUBLIC_API_BASE_URL`
   - **Value**: `https://your-railway-app.up.railway.app` (paste YOUR Railway URL)
   - **Environments**: Check all three (Production, Preview, Development)
5. Click **"Save"**
6. Go to **Deployments** tab
7. Find the latest deployment
8. Click **three dots (...)** > **"Redeploy"**
9. Wait for Vercel to redeploy (~2 minutes)

---

### Step 8: Verify Everything Works

1. Open your frontend: https://smogsense-ai.vercel.app
2. Check that data loads:
   - ✅ Current PM2.5 value shows (not "Not available in prototype")
   - ✅ Forecast shows tomorrow's prediction
   - ✅ Temperature, Humidity, Wind data shows
   - ✅ Historical chart displays
   - ✅ MAE (Model error) shows on /alert page

---

## 🎯 Configuration Files (Already Created)

Your backend includes these Railway-specific files:

- ✅ `backend/railway.json` - Railway deployment configuration
- ✅ `backend/Procfile` - Start command for Railway
- ✅ `backend/runtime.txt` - Python version specification
- ✅ `backend/requirements.txt` - Python dependencies
- ✅ `backend/models/` - Trained ML model and data files

---

## 🔧 Troubleshooting

### Build Fails
- Check the **build logs** in Railway dashboard
- Common issues:
  - Missing dependencies → Check `requirements.txt`
  - Python version → Should be 3.11

### Service Won't Start
- Check **deploy logs** (not build logs)
- Look for errors like:
  - `ModuleNotFoundError` → Missing package in `requirements.txt`
  - `FileNotFoundError` → Path issue (check file locations)
  - Port binding error → Should use `$PORT` env variable

### API Returns 500 Error
- Click on your service > **View Logs**
- Look for Python tracebacks
- Common issues:
  - Model file not found
  - CSV file not found
  - Missing CORS configuration

### Frontend Shows "Not available"
- Verify backend URL in Vercel env variables
- Check browser console (F12) for CORS errors
- Verify backend endpoints work directly

---

## 💰 Railway Free Tier Details

- **500 hours/month** free
- **$5 credit** each month
- After free hours, ~$0.000463/min (~$20/month if always on)
- **Tip**: For free tier, your backend will stay on for ~20 days
- Backend sleeps after inactivity (restarts in ~30 seconds on next request)

---

## 🎉 Success Checklist

- [ ] Railway deployment successful
- [ ] Railway domain generated
- [ ] `/health` endpoint works
- [ ] `/api/forecast` returns data
- [ ] `/api/observations` returns data
- [ ] Vercel env variable updated
- [ ] Frontend redeployed
- [ ] Frontend shows real data (not prototype placeholders)
- [ ] No CORS errors in browser console

---

## 📞 Need Help?

If you get stuck:
1. Check Railway logs (most errors show here)
2. Test backend endpoints directly first
3. Then test frontend connection
4. Share error messages for troubleshooting

---

**Ready to deploy!** 🚀

Just follow the steps above and let me know once you have your Railway backend URL!
