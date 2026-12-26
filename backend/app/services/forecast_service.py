import os
import json
import joblib
import pandas as pd
from datetime import datetime, timedelta

MODEL_DIR = os.path.join(os.path.dirname(__file__), "../../models")
ACTIVE_DIR = os.path.join(MODEL_DIR, "candidates")

def load_model():
    """Load the latest trained model"""
    registry_path = os.path.join(MODEL_DIR, "model_registry.json")
    if not os.path.exists(registry_path):
        return None, None
    
    with open(registry_path, 'r') as f:
        registry = json.load(f)
    
    if not registry:
        return None, None
    
    latest = registry[-1]
    if latest.get("file_saved"):
        model_path = os.path.join(MODEL_DIR, latest["file"].replace("models/", ""))
        info_path = model_path.replace(".joblib", "_info.json")
        
        model = joblib.load(model_path)
        with open(info_path, 'r') as f:
            info = json.load(f)
        
        return model, info
    
    return None, None

def predict_next_day(current_data: dict):
    """Predict next day PM2.5"""
    model, info = load_model()
    
    if model is None:
        return {
            "error": "No trained model available",
            "prediction": None
        }
    
    features = info["feature_columns"]
    input_df = pd.DataFrame([current_data], columns=features)
    
    prediction = float(model.predict(input_df)[0])
    
    return {
        "prediction": prediction,
        "model_version": info["candidate_version"],
        "model_mae": info["selected_model_mae"],
        "features_used": features,
        "predicted_at": datetime.utcnow().isoformat()
    }
