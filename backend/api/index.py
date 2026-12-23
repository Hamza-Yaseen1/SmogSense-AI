"""
Vercel serverless function entrypoint.

This module exports the FastAPI app instance for Vercel's Python runtime.
Vercel will invoke this as a serverless function on each request.
"""

from app.main import app

# Vercel expects a variable named 'app' or 'application'
# The FastAPI app is already created and configured in app.main
__all__ = ["app"]
