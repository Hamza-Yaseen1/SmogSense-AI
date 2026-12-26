from fastapi import APIRouter, HTTPException, Query
from app.services import forecast_service
from app.services import weather_service

router = APIRouter()

@router.get("/health")
async def health_check():
    return {"status": "ok"}

@router.get("/cities")
async def get_cities():
    """Get available cities"""
    return [
        {
            "id": "lahore",
            "name": "Lahore",
            "country": "Pakistan",
            "station": "Model Town Lahore"
        }
    ]

@router.get("/forecast")
async def get_forecast_route(city: str = Query(default="lahore")):
    """Get PM2.5 forecast for city"""
    import httpx
    import pandas as pd
    from datetime import datetime
    
    # Fetch live OpenAQ data
    async with httpx.AsyncClient(timeout=10.0) as client:
        try:
            openaq_resp = await client.get(
                "https://api.openaq.org/v3/locations/4568423/latest",
                params={"limit": 1}
            )
            openaq_data = openaq_resp.json()
            latest_pm25 = openaq_data["results"][0]["measurements"][0]["value"]
            recorded_at = openaq_data["results"][0]["measurements"][0]["datetime"]["utc"]
        except:
            # Fallback to CSV
            import os
            model_dir = os.path.join(os.path.dirname(__file__), "../../models")
            csv_path = os.path.join(model_dir, "smogsense_dataset_lahore/clean_daily_data.csv")
            df = pd.read_csv(csv_path, parse_dates=["date"])
            latest = df.sort_values("date").iloc[-1]
            latest_pm25 = float(latest["pm25_daily_avg"])
            recorded_at = latest["date"].isoformat()
        
        # Fetch weather
        try:
            weather_resp = await client.get(
                "https://api.open-meteo.com/v1/forecast",
                params={
                    "latitude": 31.48,
                    "longitude": 74.32,
                    "current": "temperature_2m,relative_humidity_2m,wind_speed_10m,precipitation"
                }
            )
            weather = weather_resp.json()["current"]
            temp = weather["temperature_2m"]
            humidity = weather["relative_humidity_2m"]
            wind = weather["wind_speed_10m"]
        except:
            temp, humidity, wind = 20.0, 50.0, 10.0
    
    # Prepare model input (use latest as all features)
    data = {
        "pm25_daily_avg": latest_pm25,
        "pm25_yesterday_avg": latest_pm25,
        "pm25_last_3_days_avg": latest_pm25,
        "pm25_last_7_days_avg": latest_pm25,
        "temperature_c": temp,
        "humidity_percent": humidity,
        "wind_speed_kmh": wind
    }
    
    result = forecast_service.predict_next_day(data)
    
    if "error" in result:
        raise HTTPException(status_code=500, detail=result["error"])
    
    return {
        "city": city,
        "current_pm25": latest_pm25,
        "forecast_pm25": result["prediction"],
        "forecast_date": datetime.utcnow().isoformat(),
        "model_version": result["model_version"],
        "model_mae": result["model_mae"],
        "recorded_at": recorded_at
    }

@router.get("/observations")
async def get_observations(city: str = Query(default="lahore")):
    """Get historical observations for city"""
    import httpx
    import pandas as pd
    import os
    
    # Get PM2.5 history from CSV
    model_dir = os.path.join(os.path.dirname(__file__), "../../models")
    csv_path = os.path.join(model_dir, "smogsense_dataset_lahore/clean_daily_data.csv")
    df = pd.read_csv(csv_path, parse_dates=["date"])
    df = df.sort_values("date")
    latest = df.iloc[-1]
    pm25 = float(latest["pm25_daily_avg"])
    
    # Get live weather
    async with httpx.AsyncClient(timeout=10.0) as client:
        try:
            weather_resp = await client.get(
                "https://api.open-meteo.com/v1/forecast",
                params={
                    "latitude": 31.48,
                    "longitude": 74.32,
                    "current": "temperature_2m,relative_humidity_2m,wind_speed_10m"
                }
            )
            weather = weather_resp.json()["current"]
            temp = weather["temperature_2m"]
            humidity = weather["relative_humidity_2m"]
            wind = weather["wind_speed_10m"]
            recorded_at = weather["time"]
        except:
            temp = float(latest["temperature_c"])
            humidity = float(latest["humidity_percent"])
            wind = float(latest["wind_speed_kmh"])
            recorded_at = latest["date"].isoformat()
    
    # Last 7 days history
    history_df = df.tail(7)
    history = []
    for _, row in history_df.iterrows():
        history.append({
            "date": row["date"].isoformat(),
            "timestamp": row["date"].isoformat(),
            "pm25": float(row["pm25_daily_avg"]),
        })
    
    return {
        "city": city,
        "station": "Model Town Lahore",
        "unit": "µg/m³",
        "source": "OpenAQ + Open-Meteo",
        "latest": {
            "value": pm25,
            "recorded_at": recorded_at,
            "status": "fresh",
            "temperature_c": temp,
            "humidity_percent": humidity,
            "wind_speed_kmh": wind,
            "precipitation_mm": None,
        },
        "observations": history,
        "history": history
    }

@router.post("/forecast")
async def get_forecast(data: dict):
    """Get PM2.5 forecast for next day"""
    try:
        result = forecast_service.predict_next_day(data)
        if "error" in result:
            raise HTTPException(status_code=500, detail=result["error"])
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/model/info")
async def get_model_info():
    """Get current model information"""
    model, info = forecast_service.load_model()
    if model is None:
        raise HTTPException(status_code=404, detail="No model available")
    return info
