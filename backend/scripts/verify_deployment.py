#!/usr/bin/env python
"""
Verify deployment configuration for Vercel.

Run this script before deploying to catch configuration issues.
"""

import sys
from pathlib import Path

# Add parent directory to path
sys.path.insert(0, str(Path(__file__).parent.parent))


def verify_entrypoint():
    """Verify api/index.py exports app."""
    print("🔍 Checking Vercel entrypoint...")
    try:
        from api.index import app
        print(f"✅ api/index.py exports app")
        print(f"   App type: {type(app).__name__}")
        print(f"   App title: {app.title}")
        return True
    except Exception as e:
        print(f"❌ Failed to import api/index.py: {e}")
        return False


def verify_config_files():
    """Verify required configuration files exist."""
    print("\n🔍 Checking configuration files...")
    
    files = {
        "vercel.json": "Vercel build configuration",
        "runtime.txt": "Python runtime version",
        "requirements.txt": "Python dependencies",
        ".vercelignore": "Deployment exclusions",
        "api/index.py": "Vercel entrypoint",
        ".env.example": "Environment template",
        ".env.production.example": "Production env template",
    }
    
    all_exist = True
    for file_path, description in files.items():
        path = Path(file_path)
        if path.exists():
            print(f"✅ {file_path:30} - {description}")
        else:
            print(f"❌ {file_path:30} - MISSING!")
            all_exist = False
    
    return all_exist


def verify_requirements():
    """Check requirements.txt has critical dependencies."""
    print("\n🔍 Checking requirements.txt...")
    
    required = ["fastapi", "uvicorn", "httpx", "pydantic", "pandas", "scikit-learn"]
    
    try:
        with open("requirements.txt") as f:
            content = f.read().lower()
        
        all_found = True
        for pkg in required:
            if pkg in content:
                print(f"✅ {pkg}")
            else:
                print(f"❌ {pkg} - MISSING!")
                all_found = False
        
        return all_found
    except Exception as e:
        print(f"❌ Failed to read requirements.txt: {e}")
        return False


def verify_endpoints():
    """Verify all five required endpoints exist."""
    print("\n🔍 Checking API endpoints...")
    
    try:
        from api.index import app
        
        expected_paths = [
            "/health",
            "/cities",
            "/cities/{city}/observations",
            "/cities/{city}/forecast",
            "/compare",
        ]
        
        routes = {route.path for route in app.routes}
        
        all_found = True
        for path in expected_paths:
            if path in routes:
                print(f"✅ {path}")
            else:
                print(f"❌ {path} - MISSING!")
                all_found = False
        
        return all_found
    except Exception as e:
        print(f"❌ Failed to check endpoints: {e}")
        return False


def main():
    """Run all verification checks."""
    print("=" * 70)
    print("SmogSense AI - Vercel Deployment Verification")
    print("=" * 70)
    
    checks = [
        verify_config_files(),
        verify_requirements(),
        verify_entrypoint(),
        verify_endpoints(),
    ]
    
    print("\n" + "=" * 70)
    if all(checks):
        print("✅ All checks passed! Ready for Vercel deployment.")
        print("=" * 70)
        return 0
    else:
        print("❌ Some checks failed. Fix issues before deploying.")
        print("=" * 70)
        return 1


if __name__ == "__main__":
    sys.exit(main())
