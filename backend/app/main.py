from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api import routes
import os

app = FastAPI(title="SmogSense AI API")

# Allow Railway and Vercel frontend
allowed_origins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "https://smogsense-ai.vercel.app",
    "https://smogsense-kikxyml5w-hamzas-projects-391b30cd.vercel.app"
]

# Add Railway preview URLs if in Railway environment
railway_env = os.getenv("RAILWAY_ENVIRONMENT")
if railway_env:
    allowed_origins.append("*")  # Railway preview URLs are dynamic

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(routes.router, prefix="/api")

@app.get("/")
async def root():
    return {"message": "SmogSense AI Backend", "status": "running"}

@app.get("/health")
async def health():
    return {"status": "healthy"}
