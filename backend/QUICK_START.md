# Quick Start - Vercel Deployment

## 🚀 Deploy in 5 Steps

### 1️⃣ Push to GitHub
```bash
git add .
git commit -m "Vercel deployment ready"
git push origin main
```

### 2️⃣ Import to Vercel
1. Go to: https://vercel.com/dashboard
2. Click: **"Add New..."** → **"Project"**
3. Select: Your GitHub repository
4. Click: **"Import"**

### 3️⃣ Set Environment Variable
In Vercel dashboard:
- Go to: **Settings** → **Environment Variables**
- Add: `OPENAQ_API_KEY` = `your_key_here`
- Select: All environments (Production, Preview, Development)
- Click: **Save**

### 4️⃣ Deploy
Click: **"Deploy"** button

Wait 2-4 minutes ⏳

### 5️⃣ Test
```bash
curl https://YOUR_PROJECT.vercel.app/health
# Expected: {"status":"ok"}
```

Visit: `https://YOUR_PROJECT.vercel.app/docs`

---

## 📚 Need More Details?

- **Complete guide:** `DEPLOYMENT.md`
- **Full documentation:** `README.md`
- **Preparation report:** `FINAL_REPORT.md`

---

## ⚡ Optional: Add Data Files

If you want observations and predictions to work:

```bash
# Commit CSV and model files
git add data/clean_daily_data.csv
git add models/model.joblib
git add models/model_info.json
git commit -m "Add data and model files"
git push
```

Vercel will automatically redeploy.

---

## ✅ Verification

Test all endpoints:
```bash
# Health check
curl https://YOUR_PROJECT.vercel.app/health

# Cities
curl https://YOUR_PROJECT.vercel.app/cities

# Observations (503 if CSV missing)
curl https://YOUR_PROJECT.vercel.app/cities/lahore/observations

# Forecast (requires OPENAQ_API_KEY)
curl https://YOUR_PROJECT.vercel.app/cities/lahore/forecast

# Compare
curl https://YOUR_PROJECT.vercel.app/compare
```

---

## 🎯 Success!

Your API is now live at: `https://YOUR_PROJECT.vercel.app`

Update your frontend:
```javascript
const API_URL = 'https://YOUR_PROJECT.vercel.app';
```

---

**Questions?** See `DEPLOYMENT.md` for troubleshooting.
