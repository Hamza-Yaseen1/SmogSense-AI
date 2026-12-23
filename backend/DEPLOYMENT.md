# Vercel Deployment Checklist

## Pre-Deployment Verification

### ✅ Files Created/Modified

**New Files:**
- ✅ `api/index.py` - Vercel serverless entrypoint
- ✅ `vercel.json` - Vercel build configuration
- ✅ `.vercelignore` - Files to exclude from deployment
- ✅ `runtime.txt` - Python 3.11 runtime specification
- ✅ `README.md` - Comprehensive documentation with deployment guide
- ✅ `DEPLOYMENT.md` - This checklist

**Modified Files:**
- ✅ `.gitignore` - Added `.vercel` directory

**Unchanged:**
- ✅ All existing functionality preserved
- ✅ All five API endpoints working
- ✅ Test suite passing (73 tests, 8 subtests)

### ✅ Code Verification

```bash
# Run from backend directory
.\venv\Scripts\python.exe -m pytest -q
```

**Result:** ✅ 73 passed, 3 warnings (harmless), 8 subtests passed

### ✅ Serverless Compatibility

| Component | Status | Notes |
|-----------|--------|-------|
| FastAPI app initialization | ✅ | `app = create_app()` works serverless |
| Lifespan context manager | ✅ | Runs once per cold start |
| Model loading | ✅ | Lazy-loaded, cached per instance |
| HTTPX client | ✅ | Created per request, auto-closed |
| OpenAQ cache | ✅ | 60s TTL, instance-local |
| Daily forecast cache | ⚠️ | Instance-local, see limitations |
| CSV file access | ✅ | File system access works |
| Environment variables | ✅ | Loaded via Pydantic Settings |
| Timezone handling | ✅ | `zoneinfo` with `tzdata` package |

### ⚠️ Known Limitations

**Daily Forecast Cache:**
- Cache is in-memory and per-instance
- Different users may see different forecasts if hitting different instances
- Cache resets on cold starts (~5-10 min inactivity)
- **Future solution**: Redis/Upstash or scheduled generation

**File Availability:**
- `data/clean_daily_data.csv` - Currently empty (0 bytes)
- `models/model.joblib` - Not present
- `models/model_info.json` - Not present
- API gracefully degrades when files missing

**Multi-Instance Behavior:**
- Each Vercel instance loads model independently
- No shared state between instances
- Forecast cache not synchronized

## Deployment Steps

### 1. GitHub Repository Setup

**Create/Update Repository:**

```bash
# From D:\SmogSense AI\backend

# Initialize if needed
git init
git add .
git commit -m "Prepare SmogSense AI backend for Vercel deployment"
git branch -M main

# Add remote (replace with your repository)
git remote add origin https://github.com/YOUR_USERNAME/smogsense-backend.git

# Push
git push -u origin main
```

**Verify:**
- ✅ All deployment files pushed
- ✅ `.env` excluded (in `.gitignore`)
- ✅ `venv/` excluded
- ✅ `__pycache__/` excluded

### 2. Vercel Project Import

1. Go to https://vercel.com/dashboard
2. Click **"Add New..."** → **"Project"**
3. Select **"Import Git Repository"**
4. Authorize GitHub and select your repository
5. Vercel auto-detects configuration

**Verify Auto-Detection:**
- ✅ Framework: **Python**
- ✅ Root Directory: **`./`** (or leave default)
- ✅ Build Command: Auto-detected from `vercel.json`
- ✅ Output Directory: Auto-managed

### 3. Environment Variables Configuration

**Required Variables** (add in Vercel dashboard):

| Variable | Value | Environments |
|----------|-------|--------------|
| `OPENAQ_API_KEY` | `your_actual_key_here` | Production, Preview, Development |
| `OPENAQ_LOCATION_ID` | `4568423` | Production, Preview, Development |
| `APP_ENV` | `production` | Production only |
| `TIMEZONE` | `Asia/Karachi` | All |

**Optional Variables:**

| Variable | Example | Notes |
|----------|---------|-------|
| `CORS_ORIGINS` | `https://your-frontend.vercel.app` | Add your frontend URL |
| `DATASET_PATH` | `data/clean_daily_data.csv` | Default works |
| `MODEL_PATH` | `models/model.joblib` | Default works |
| `MODEL_INFO_PATH` | `models/model_info.json` | Default works |

**How to Add:**
1. Go to Project **Settings** → **Environment Variables**
2. Add each variable
3. Select applicable environments
4. Click **Save**

### 4. Deploy

Click **"Deploy"** button.

**Deployment Progress:**
1. Installing build dependencies (~30-60s)
2. Installing Python dependencies from `requirements.txt` (~60-120s)
3. Building serverless function (~10-20s)
4. Deploying to edge network (~5-10s)

**Total Time:** ~2-4 minutes

### 5. Post-Deployment Testing

#### Health Check

```bash
curl https://YOUR_PROJECT.vercel.app/health
```

**Expected:**
```json
{"status":"ok"}
```

#### Cities Endpoint

```bash
curl https://YOUR_PROJECT.vercel.app/cities
```

**Expected:**
```json
{
  "cities": [
    {
      "id": "lahore",
      "name": "Lahore",
      "country": "Pakistan"
    }
  ]
}
```

#### Observations (will return 503 if CSV missing)

```bash
curl https://YOUR_PROJECT.vercel.app/cities/lahore/observations
```

**With CSV:** Returns `{"points": [...]}`  
**Without CSV:** Returns `{"detail": "..."}`  with 503 status

#### Forecast (requires OpenAQ API key)

```bash
curl https://YOUR_PROJECT.vercel.app/cities/lahore/forecast
```

**Expected (without model):**
```json
{
  "latest_observation": {
    "pm25": 123.45,
    "unit": "µg/m³",
    "observed_at": "2026-12-23T...",
    "freshness_status": "fresh",
    "station_name": "...",
    "source_name": "OpenAQ"
  },
  "forecast": {
    "forecast_date": null,
    "predicted_pm25": null,
    "unit": "µg/m³",
    "based_on_date": null,
    "model_name": null,
    "model_mae": null
  },
  "model_info": {
    "selected_model_name": null,
    "selected_model_mae": null,
    "baseline_mae": null,
    "model_loaded": false
  }
}
```

**If OpenAQ key missing/invalid:** Returns 503

#### Interactive Documentation

Visit:
```
https://YOUR_PROJECT.vercel.app/docs
```

Test all endpoints interactively.

### 6. Monitor Deployment

**View Logs:**
```bash
# Install Vercel CLI (optional)
npm i -g vercel

# View logs
vercel logs YOUR_PROJECT
```

**Or use Vercel Dashboard:**
1. Go to your project
2. Click **"Logs"** tab
3. Monitor real-time requests and errors

## Troubleshooting

### Build Failures

**Check Vercel build logs** for:
- Python version mismatch (must support 3.11+)
- Dependency conflicts in `requirements.txt`
- Missing system libraries

**Solution:**
- Verify `runtime.txt` specifies `python-3.11`
- Pin dependency versions in `requirements.txt`
- Check Vercel Python runtime limitations

### Runtime Errors

**503 Service Unavailable:**
- Check `OPENAQ_API_KEY` is set correctly
- Verify OpenAQ API is accessible
- Check if rate-limited

**404 Not Found:**
- Verify route configuration in `vercel.json`
- Check `api/index.py` exports `app`

**500 Internal Server Error:**
- Check Vercel logs for Python exceptions
- Verify model/CSV file paths if used
- Check environment variable formatting

### CORS Issues

**Frontend cannot access API:**

1. Add frontend domain to `CORS_ORIGINS`:
   ```
   CORS_ORIGINS=https://your-frontend.vercel.app,https://www.yourdomain.com
   ```

2. Redeploy or use Vercel dashboard to update environment variable

3. Test with `curl`:
   ```bash
   curl -H "Origin: https://your-frontend.vercel.app" \
        -H "Access-Control-Request-Method: GET" \
        -X OPTIONS \
        https://YOUR_PROJECT.vercel.app/cities
   ```

### Model/Data Files

**To deploy CSV and model files:**

**Option 1: Commit to repository** (if <100MB total)
```bash
# Remove from .gitignore temporarily
git add data/clean_daily_data.csv
git add models/model.joblib
git add models/model_info.json
git commit -m "Add data and model files"
git push
```

**Option 2: External storage**
- Upload to S3/Google Cloud Storage
- Modify services to fetch on startup
- Cache locally per instance

**Option 3: Vercel Blob Storage**
- Use `@vercel/blob` package
- Upload via CLI or dashboard
- Fetch in `model_service.py` / `dataset_service.py`

## Redeployment

**Automatic on every push:**
```bash
git add .
git commit -m "Your changes"
git push
```

Vercel rebuilds and deploys automatically.

**Manual via dashboard:**
1. Go to Deployments tab
2. Click **"Redeploy"** on any previous deployment

## Production Readiness

### ✅ Ready Now
- Health check endpoint
- Cities listing
- OpenAQ live observations
- Error handling and graceful degradation
- CORS configuration
- OpenAPI documentation
- Timezone handling (Asia/Karachi)
- Test coverage

### ⚠️ Needs Attention
- **Data Files**: Commit CSV or use external storage
- **Model Files**: Commit model or use external storage
- **Daily Forecast Persistence**: Consider Redis/Upstash for multi-instance consistency
- **Monitoring**: Set up Vercel Analytics or external monitoring
- **Rate Limiting**: Consider adding rate limits for public API
- **Caching**: Consider CDN caching for `/cities` and `/observations`

### 🔮 Future Enhancements
- Database for historical data (PostgreSQL/Supabase)
- Scheduled forecast generation (Vercel Cron)
- Redis cache for daily forecasts (Upstash)
- Authentication for admin endpoints
- Webhook notifications for air quality alerts
- Multi-city support

## Support

**Documentation:**
- Main README: `README.md`
- Work History: `HISTORY.md`
- API Docs: `https://YOUR_PROJECT.vercel.app/docs`

**Vercel Resources:**
- [Python on Vercel](https://vercel.com/docs/functions/serverless-functions/runtimes/python)
- [Environment Variables](https://vercel.com/docs/projects/environment-variables)
- [Deployment Configuration](https://vercel.com/docs/projects/project-configuration)

**Testing Issues:**
```bash
# Local test
.\venv\Scripts\python.exe -m pytest -q

# Test specific module
.\venv\Scripts\python.exe -m pytest tests/test_forecast.py -v

# Run with logs
.\venv\Scripts\python.exe -m pytest -v -s
```

---

**Last Updated:** 2026-12-23  
**Status:** ✅ Ready for deployment  
**Tests:** ✅ 73 passed, 8 subtests passed
