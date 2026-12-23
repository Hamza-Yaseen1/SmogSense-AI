import logging
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import APIRouter, FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import router as api_router
from app.core.config import settings
from app.schemas.responses import HealthResponse
from app.services import model_service

logger = logging.getLogger("smogsense")

system_router = APIRouter()


@system_router.get(
    "/health",
    response_model=HealthResponse,
    tags=["system"],
    summary="Health check",
    description="Return the service health status.",
)
async def health() -> HealthResponse:
    return HealthResponse(status="ok")


def configure_logging() -> None:
    logging.basicConfig(
        level=logging.INFO,
        format="%(asctime)s %(levelname)s [%(name)s] %(message)s",
    )


@asynccontextmanager
async def lifespan(_app: FastAPI) -> AsyncIterator[None]:
    logger.info("%s starting (env=%s)", settings.APP_NAME, settings.APP_ENV)
    model_service.initialize_model_service()
    yield
    logger.info("%s stopped", settings.APP_NAME)


def create_app() -> FastAPI:
    configure_logging()

    app = FastAPI(
        title=settings.APP_NAME,
        lifespan=lifespan,
        openapi_tags=[
            {
                "name": "system",
                "description": "Service health and operational status.",
            },
            {
                "name": "cities",
                "description": "Air quality observations, forecasts, and city comparison.",
            },
        ],
    )
    app.include_router(system_router)
    app.include_router(api_router)

    origins = settings.cors_origins
    if origins:
        app.add_middleware(
            CORSMiddleware,
            allow_origins=origins,
            allow_credentials="*" not in origins,
            allow_methods=["*"],
            allow_headers=["*"],
        )

    return app


app = create_app()
