from datetime import date, datetime

from pydantic import BaseModel, ConfigDict


class ErrorResponse(BaseModel):
    detail: str


class HealthResponse(BaseModel):
    status: str


class CityItem(BaseModel):
    id: str
    name: str
    station_name: str
    source_name: str


class CitiesResponse(BaseModel):
    cities: list[CityItem]


class ObservationPoint(BaseModel):
    date: date
    pm25_daily_avg: float
    temperature_c: float | None = None
    humidity_percent: float | None = None
    wind_speed_kmh: float | None = None


class ObservationsResponse(BaseModel):
    city: str
    points: list[ObservationPoint]


class CompareResponse(BaseModel):
    message: str


class LatestObservation(BaseModel):
    pm25: float
    unit: str
    observed_at: datetime | None
    freshness_status: str
    station_name: str
    source_name: str


class ForecastDetails(BaseModel):
    forecast_date: date | None
    predicted_pm25: float | None
    unit: str
    based_on_date: date | None
    model_name: str | None
    model_mae: float | None


class ModelInfo(BaseModel):
    selected_model_name: str | None
    selected_model_mae: float | None
    baseline_mae: float | None
    model_loaded: bool


class ForecastResponse(BaseModel):
    latest_observation: LatestObservation
    forecast: ForecastDetails
    model_info: ModelInfo
