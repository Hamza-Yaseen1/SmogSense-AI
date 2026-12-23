# SmogSense AI Backend

FastAPI-based air quality monitoring and forecasting service for Lahore, Pakistan.

## Features

- Real-time PM2.5 observations from OpenAQ API
- ML-based daily PM2.5 forecasting
- Historical air quality data
- RESTful API with OpenAPI documentation
- Timezone-aware timestamps (Asia/Karachi)

## Tech Stack

- **Framework**: FastAPI 0.168.4
- **HTTP Client**: httpx 0.29.0
- **Data Processing**: pandas 3.1.2, numpy 2.5.5
- **ML**: scikit-learn 1.10.0, joblib 1.6.0
- **Validation**: Pydantic 2.14.4

## API Endpoints

- `GET /health` - Service health check
- `GET /cities` - List available cities
- `GET /cities/{city}/observations` - Historical PM2.5 data
- `GET /cities/{city}/forecast` - Daily forecast with live observation
- `GET /compare` - Compare cities (single city only)

## Local Development

### Prerequisites

- Python 3.11+
- pip

### Setup

1. Clone the repository:
```bash
git clone <your-repo-url>
cd backend
```

2. Create virtual environment:
```bash
python -m venv venv
```

3. Activate virtual environment:
   - Windows: `.\venv\Scripts\activate`
   - macOS/Linux: `source venv/bin/activate`

4. Install dependencies:
```bash
pip install -r requirements.txt
```

5. Configure environment:
```bash
cp .env.example .env
# Edit .env and add your OpenAQ API key
```

6. Run the development server:
```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

7. Open API documentation:
   - Swagger UI: http://localhost:8000/docs
   - ReDoc: http://localhost:8000/redoc

### Testing

Install test dependencies:
```bash
pip install -r requirements-dev.txt
```

Run tests:
```bash
python -m pytest -q
```

## Vercel Deployment

This backend is configured for serverless deployment on Vercel.

### Prerequisites

- GitHub account
- Vercel account (free tier works)
- OpenAQ API key

### Deployment Steps

#### 1. Prepare Your Repository

Ensure your code is ready:
```bash
# From the backend directory
git status
# Make sure all changes are committed
```

#### 2. Push to GitHub

**Option A: New Repository**
```bash
# Create a new repository on GitHub (do not initialize with README)
# Then run:
git init
git add .
git commit -m "Initial commit: SmogSense AI backend"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
git push -u origin main
```

**Option B: Existing Repository**
```bash
git add .
git commit -m "Prepare for Vercel deployment"
git push
```

#### 3. Import to Vercel

1. Go to [Vercel Dashboard](https://vercel.com/dashboard)
2. Click **"Add New..."** → **"Project"**
3. Click **"Import"** next to your GitHub repository
4. Vercel will auto-detect the project settings

#### 4. Configure Environment Variables

In the Vercel project settings, add these environment variables:

**Required:**
- `OPENAQ_API_KEY` - Your OpenAQ API key
- `OPENAQ_LOCATION_ID` - `4568423` (Lahore location)
- `APP_ENV` - `production`
- `TIMEZONE` - `Asia/Karachi`

**Optional:**
- `CORS_ORIGINS` - Comma-separated allowed origins (e.g., `https://your-frontend.vercel.app`)
- `DATASET_PATH` - `data/clean_daily_data.csv` (default)
- `MODEL_PATH` - `models/model.joblib` (default)
- `MODEL_INFO_PATH` - `models/model_info.json` (default)

**How to add environment variables:**
1. Go to your project → **Settings** → **Environment Variables**
2. Add each variable name and value
3. Select **Production**, **Preview**, and **Development** environments
4. Click **Save**

#### 5. Deploy

Click **"Deploy"** in Vercel dashboard. Vercel will:
- Install Python dependencies
- Build the serverless function
- Deploy to a `.vercel.app` domain

Deployment typically takes 1-2 minutes.

#### 6. Test Your Deployment

Once deployed, test the endpoints:

```bash
# Replace YOUR_PROJECT with your Vercel URL
curl https://YOUR_PROJECT.vercel.app/health

curl https://YOUR_PROJECT.vercel.app/cities

curl https://YOUR_PROJECT.vercel.app/cities/lahore/observations

curl https://YOUR_PROJECT.vercel.app/cities/lahore/forecast
```

Or visit the interactive docs:
```
https://YOUR_PROJECT.vercel.app/docs
```

### Redeployment

Vercel automatically redeploys on every push to your main branch:

```bash
git add .
git commit -m "Update feature"
git push
```

Monitor deployment status in the Vercel dashboard.

## Serverless Considerations

### HTTPX Lifecycle

The OpenAQ service uses `httpx.AsyncClient` with automatic connection management. Each serverless invocation creates a new client and closes it after the request.

### Model Loading

The ML model loads once per cold start (new serverless instance). Vercel keeps instances warm for ~5 minutes of inactivity. Model loading takes ~100-500ms on cold starts.

### Daily Forecast Caching

Forecasts are cached per local day (Asia/Karachi timezone). The cache is **process-local and in-memory**:

- ✅ Works within a single request
- ✅ Works across requests on the same warm instance
- ⚠️ Resets on cold starts (~5-10 minutes of inactivity)
- ⚠️ Not shared across multiple concurrent instances

**Limitation**: Users may see different forecasts for the same day if requests hit different instances. For production consistency across instances, consider:
- Redis/Upstash for persistent daily cache
- Scheduled forecast generation (Vercel Cron)
- Database-backed forecast storage

### File Availability

**CSV Data**: The `data/clean_daily_data.csv` file must be:
- Committed to your repository, OR
- Fetched from external storage (S3, Google Cloud Storage), OR
- Replaced with a database

**ML Model**: The `models/model.joblib` and `models/model_info.json` files must be:
- Committed to your repository (if <100MB total), OR
- Loaded from external storage with signed URLs

**Current Status**: Data and model files are **not included** in this repository. The API gracefully degrades:
- Missing dataset → `GET /observations` returns `503`
- Missing model → `GET /forecast` returns `200` with `model_loaded: false` and null predictions

## Environment Variables Reference

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `APP_NAME` | No | `SmogSense AI` | Application name |
| `APP_ENV` | No | `development` | Environment (`development`/`production`) |
| `OPENAQ_API_KEY` | Yes | - | OpenAQ API key for live observations |
| `OPENAQ_LOCATION_ID` | No | `4568423` | Lahore location ID |
| `DATASET_PATH` | No | `data/clean_daily_data.csv` | Path to historical CSV |
| `MODEL_PATH` | No | `models/model.joblib` | Path to trained model |
| `MODEL_INFO_PATH` | No | `models/model_info.json` | Path to model metadata |
| `TIMEZONE` | No | `Asia/Karachi` | Local timezone |
| `CORS_ORIGINS` | No | `http://localhost:3000` | Comma-separated allowed origins |

## Troubleshooting

### Deployment Fails

**Check build logs** in Vercel dashboard:
- Look for Python dependency conflicts
- Verify `requirements.txt` is valid
- Check Python version compatibility (3.11+)

### 503 Errors

**Missing OpenAQ API key**:
- Verify `OPENAQ_API_KEY` is set in Vercel environment variables
- Check key is valid at https://api.openaq.org/

**Missing dataset**:
- Commit `data/clean_daily_data.csv` to repository
- Or configure external storage

### Model Not Loading

**Check model files exist**:
- `models/model.joblib`
- `models/model_info.json`

**Check Vercel logs** for loading errors:
```bash
vercel logs YOUR_PROJECT
```

### CORS Issues

Add your frontend domain to `CORS_ORIGINS`:
```
CORS_ORIGINS=https://your-frontend.vercel.app,https://your-domain.com
```

## Project Structure

```
backend/
├── api/
│   └── index.py          # Vercel entrypoint
├── app/
│   ├── main.py           # FastAPI application
│   ├── api/
│   │   └── routes.py     # API endpoints
│   ├── core/
│   │   ├── config.py     # Settings
│   │   └── constants.py  # Constants
│   ├── schemas/
│   │   └── responses.py  # Pydantic models
│   ├── services/
│   │   ├── dataset_service.py
│   │   ├── forecast_service.py
│   │   ├── model_service.py
│   │   └── openaq_service.py
│   └── utils/
│       └── timezone.py
├── data/
│   └── clean_daily_data.csv  # Historical data (not in repo)
├── models/
│   ├── model.joblib          # Trained model (not in repo)
│   └── model_info.json       # Model metadata (not in repo)
├── tests/                    # Test suite
├── .env.example              # Environment template
├── .gitignore
├── .vercelignore
├── requirements.txt          # Production dependencies
├── requirements-dev.txt      # Development dependencies
├── runtime.txt               # Python version for Vercel
└── vercel.json               # Vercel configuration
```

## License

[Your License Here]

## Contact

[Your Contact Info]
