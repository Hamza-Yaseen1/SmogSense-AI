from fastapi import APIRouter, HTTPException

from app.core.constants import CITY_ID, CITY_NAME, SOURCE_NAME, STATION_NAME
from app.schemas.responses import (
    CitiesResponse,
    CityItem,
    CompareResponse,
    ErrorResponse,
    ForecastResponse,
    ObservationsResponse,
)
from app.services import dataset_service, forecast_service, openaq_service

router = APIRouter()

_CITY = CityItem(
    id=CITY_ID,
    name=CITY_NAME,
    station_name=STATION_NAME,
    source_name=SOURCE_NAME,
)


@router.get(
    "/cities",
    response_model=CitiesResponse,
    tags=["cities"],
    summary="List available cities",
    description="Return the cities currently supported by SmogSense AI.",
)
def get_cities() -> CitiesResponse:
    return CitiesResponse(cities=[_CITY])


@router.get(
    "/cities/{city}/observations",
    response_model=ObservationsResponse,
    tags=["cities"],
    summary="List daily PM2.5 observations",
    description="Return daily average PM2.5 observations for the requested supported city.",
    responses={
        404: {
            "description": "City is not supported.",
            "model": ErrorResponse,
        },
        503: {
            "description": "Historical dataset is unavailable.",
            "model": ErrorResponse,
        },
    },
    response_model_exclude_none=True,
)
def get_observations(city: str) -> ObservationsResponse:
    if city != CITY_ID:
        raise HTTPException(status_code=404, detail="City not found")

    try:
        points = dataset_service.get_observations()
    except dataset_service.DatasetUnavailableError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc

    return ObservationsResponse(city=CITY_ID, points=points)


@router.get(
    "/cities/{city}/forecast",
    response_model=ForecastResponse,
    tags=["cities"],
    summary="Get latest observation and next-day forecast",
    description=(
        "Return the latest OpenAQ observation and next-day PM2.5 forecast for the "
        "requested supported city. Forecast values are null when unavailable."
    ),
    responses={
        404: {
            "description": "City is not supported.",
            "model": ErrorResponse,
        },
        503: {
            "description": "Live OpenAQ observation is unavailable.",
            "model": ErrorResponse,
        },
    },
)
async def get_forecast(city: str) -> ForecastResponse:
    if city != CITY_ID:
        raise HTTPException(status_code=404, detail="City not found")

    try:
        return await forecast_service.get_forecast()
    except openaq_service.OpenAQUnavailableError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc


@router.get(
    "/compare",
    response_model=CompareResponse,
    tags=["cities"],
    summary="Compare cities",
    description=(
        "Compare supported cities. The current single-city contract returns an "
        "informational message."
    ),
)
def compare_cities() -> CompareResponse:
    return CompareResponse(message="Only one city available")
