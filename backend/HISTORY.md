# SmogSense AI Backend — Work History

Last updated: 2026-12-23

This file is a handoff note for future OpenCode sessions. Read this before continuing work.

## Project Context

- Project: SmogSense AI
- Backend root: `D:\SmogSense AI\backend`
- Stack: FastAPI, Pydantic, pandas, scikit-learn, joblib, httpx
- Python executable: `.\venv\Scripts\python.exe`
- Run commands from `D:\SmogSense AI\backend`
- Tests use stdlib `unittest` because `pytest` is not installed in the venv.

## Hard Constraintscls
- Do **not** create fake CSV files in the repo.
- Do **not** create fake production model artifacts.
- Do **not** generate a dummy model or invent model metadata.
- Do **not** invent model names, MAE values, baseline MAE, feature names, or predictions.
- Do **not** use baseline MAE as the actual prediction.
- Do **not** generate predictions when the model or required historical data is missing.
- Keep missing metadata fields unavailable (`null` / `None`).
- Keep `model_loaded` accurate.
- Do **not** change the frozen API contract.
- Do **not** commit or push unless explicitly requested.
- Test fixtures may use temporary directories only.
- Do **not** introduce a new persistent storage system without approval; document the requirement instead.

## Frozen API Contract

- `GET /health`
  - `{"status": "ok"}`
- `GET /cities`
  - Returns Lahore only.
- `GET /cities/{city}/observations`
  - Non-Lahore city: `404`
  - Missing/0-byte/malformed/empty dataset: `503`
  - Success: `points: [{date, pm25_daily_avg}]`
- `GET /cities/{city}/forecast`
  - Non-Lahore city: `404`
  - OpenAQ failure: `503` only for OpenAQ failures
  - Missing CSV or model: still `200`, with nullable fields and `model_loaded: false`
  - Shape includes `latest_observation`, `forecast`, `model_info`
- `GET /compare`
  - `{"message": "Only one city available"}`

## Current Model Architecture

### `app/services/model_service.py`

Implemented:

- `ModelMetadata` frozen dataclass:
  - `selected_model_name: str | None`
  - `selected_model_mae: float | None`
  - `baseline_mae: float | None`
  - `features: list[str] | None`
  - Compatibility properties: `model_name`, `model_mae`
- `ModelUnavailableError`
- `ModelService(model_path: Path, metadata_path: Path)`
  - `load()` is idempotent; repeated calls do not reload.
  - Missing model file: logs warning, `model_loaded=False`, `model=None`, metadata remains empty.
  - Joblib load failure: caught, logged, app does not crash.
  - Loaded `None` model: treated as unavailable.
  - Missing/invalid/non-object metadata JSON: safe null metadata, app does not crash.
  - Metadata numeric fields reject booleans and non-finite values.
  - Supported metadata aliases:
    - `selected_model_name` / `model_name`
    - `selected_model_mae` / `model_mae`
    - `baseline_mae`
    - `features` / `feature_names` / `feature_columns`
  - `predict(features)` raises `ModelUnavailableError` when no usable model is loaded.
- Module singleton:
  - `initialize_model_service(model_path=None, metadata_path=None)`
  - `get_model_service()`
  - Default paths come from `settings.model_path` and `settings.model_info_path`.

### Startup

`app/main.py` lifespan now calls:

```python
model_service.initialize_model_service()
```

once before serving requests. No per-request loading is done.

### Forecast Integration

`app/services/forecast_service.py`:

- Reads the already-initialized model service via `get_model_service()`.
- If model is loaded, populates:
  - `model_info.selected_model_name`
  - `model_info.selected_model_mae`
  - `model_info.baseline_mae`
  - `model_info.model_loaded`
  - `forecast.model_name`
  - `forecast.model_mae`
- If model is not loaded, those fields remain `None` / `false`.
- Fetches the latest OpenAQ observation independently on every request.
- Selects the latest complete dataset date strictly before the current local (`Asia/Karachi`) date as `based_on_date`.
- Builds a feature DataFrame in `metadata.features` order and calls the loaded model.
- Supported features:
  - `pm25_lag_1`, `pm25_lag_2`, `pm25_lag_3` (and general `pm25_lag_N`)
  - `pm25_rolling_mean_3` (and general `pm25_rolling_mean_N`)
  - `month`, `day`, `day_of_week`, `day_of_year` for the forecast date
- `forecast_date` is `based_on_date + 1 day` only when a finite prediction is produced; otherwise `None`.
- Missing model, missing dataset, missing/unsupported feature metadata, insufficient history, non-finite predictions, and prediction exceptions leave the forecast unavailable without crashing.
- Successful forecasts are cached in memory for the current local day. The latest OpenAQ observation still updates on every request, while the forecast prediction and dates stay fixed for that day.
- `clear_daily_forecast_cache()` exists for test isolation.
- Persistent storage limitation: the daily cache is process-local and in-memory only. Render restarts and multiple workers/instances need a persistent store to guarantee the same fixed daily forecast across processes; this has been documented in the service module docstring, but no new storage system has been added.

## Dataset Service Fixes

`app/services/dataset_service.py`:

- CSV read and parsing errors are wrapped in `DatasetUnavailableError`.
- Mixed-timezone date columns now fail safely instead of causing a `500`.
- PM2.5 values are converted with `pd.to_numeric(..., errors="coerce")`.
- Non-finite values (`inf`, `-inf`, `nan`) are rejected/filtered.
- Rows with invalid dates or invalid PM2.5 values are dropped.
- If no usable rows remain, raises `DatasetUnavailableError`.
- Route behavior verified: malformed CSV causes `GET /cities/lahore/observations` to return `503`.

## Timezone Fix

`app/utils/timezone.py`:

- `freshness_status()` now returns `"unavailable"` for future timestamps (`age < 0`).
- Timestamps older than 24 hours are no longer downgraded to `"unavailable"`; any non-future timestamp older than 3 hours remains `"delayed"`.
- Existing thresholds remain:
  - `<= 3 hours` → `"fresh"`
  - `> 3 hours` (non-future) → `"delayed"`
  - missing/future timestamp → `"unavailable"`

## API Documentation and Route Coverage

- `app/main.py` now declares top-level OpenAPI tags with descriptions for `system` and `cities`, and documents the `/health` operation summary/description.
- `app/api/routes.py` now documents summaries and descriptions for all five contract endpoints, plus documented `404` and `503` responses for observations and forecast.
- `app/schemas/responses.py` now defines a docs-only `ErrorResponse(detail: str)` schema used in OpenAPI `404`/`503` response metadata.
- Runtime error behavior is unchanged: routes still raise FastAPI `HTTPException`, producing the default `{"detail": "..."}` JSON body.
- The exact agreed error-response envelope/field names/messages are not recorded in this history and still need confirmation from Arshi; if the contract differs, update both runtime responses and the documented `ErrorResponse` schema together.

## Tests Added

Pytest runs the existing `unittest`-style tests and the newer pytest modules. All tests use temporary directories and mocked OpenAQ HTTP calls; no production dataset/model artifacts are required.

- `tests/conftest.py`
  - Shared cache resets, temporary dataset/model/metadata paths, `TestClient` fixtures, mocked HTTPX helpers, retry-sleep capture, and an autouse guard against real network calls.
- `tests/test_api_pytest.py`
  - Health, cities, and compare contracts.
  - Observation sorting, unknown-city `404`, missing/invalid CSV `503`.
  - Forecast missing-model/missing-dataset/invalid-dataset behavior, loaded test model prediction, freshness states, and `Asia/Karachi` timestamp serialization.
- `tests/test_openaq_http.py`
  - Mocked HTTPX success parsing, PM2.5 selection, request URL/header/cache assertions, retry on HTTP 500, non-retryable 401, and endpoint-level success/timeout behavior.
- `tests/test_timezone_pytest.py`
  - Karachi offset and midnight crossing, current date behavior, and forecast date use across a UTC/local date boundary.

- `tests/test_model_service.py`
  - Missing model files leave model unloaded.
  - Successful model + metadata loading, metadata fields, prediction, idempotent `load()`.
  - Missing metadata file keeps metadata null.
  - Partial metadata keeps missing fields null.
  - App startup calls `initialize_model_service()` exactly once.
- `tests/test_dataset_service.py`
  - Mixed-timezone CSV raises `DatasetUnavailableError`.
  - Non-finite PM2.5 rows are rejected.
  - All-non-finite dataset is unavailable.
  - Malformed CSV returns `503` from the observations route.
- `tests/test_timezone.py`
  - Future timestamp → `"unavailable"`.
  - Missing timestamp → `"unavailable"`.
  - 3-hour-old timestamp → `"fresh"`.
  - 4-hour-old timestamp → `"delayed"`.
  - 25-hour-old timestamp → `"delayed"` (regression test; verified red then green via TDD).
- `tests/test_health.py`
  - Exact `/health` response contract.
- `tests/test_cities.py`
  - Exact `/cities` Lahore-only contract and `/compare` single-city message.
- `tests/test_observations.py`
  - Non-Lahore `404` body, missing/empty dataset `503`, sorted observation payload matching the contract.
- `tests/test_forecast_routes.py`
  - Non-Lahore `404`, OpenAQ failure `503`, missing dataset/model `200` with nullable fields, and loaded-model forecast prediction using temporary artifacts only.
- `tests/test_openapi.py`
  - All five routes have expected tags, summaries, descriptions, and success response content.
  - Top-level tag descriptions exist.
  - Observations and forecast document `404`/`503` using `ErrorResponse`.
- `tests/test_forecast.py`
  - Missing model reports `model_loaded=False` and null model fields while preserving `based_on_date`.
  - Loaded model metadata appears in `model_info` and `forecast` fields.
  - `load()` is not called per forecast request.
  - Malformed dataset produces `based_on_date: null` without crashing forecast.
  - Missing dataset keeps model metadata loaded and forecast unavailable.
  - `based_on_date` excludes today/future rows and uses the latest complete historical day.
  - Feature construction uses lag/rolling values from the reference date and calendar values from the forecast date.
  - Daily forecast stays fixed while the latest observation changes; it recomputes on the next local day.
  - Missing feature metadata, unsupported features, insufficient history, non-finite predictions, and prediction exceptions leave prediction unavailable.
  - Integration test loads a real scikit-learn `LinearRegression` joblib fixture and verifies `predicted_pm25`.

## Test Command and Current Result

```powershell
.\venv\Scripts\python.exe -m pytest -q
```

Install test dependencies with:

```powershell
.\venv\Scripts\python.exe -m pip install -r requirements-dev.txt
```

Current result: **73 passed, 8 subtests passed** (plus 3 harmless warnings).

Known harmless warnings during tests:

```text
StarletteDeprecationWarning: Using `httpx` with `starlette.testclient` is deprecated; install `httpx2` instead.
UserWarning: X has feature names, but LinearRegression was fitted without feature names
```

The second warning comes from two pre-existing unittest fixtures that fit without feature names; the new pytest fixtures avoid it.

## Relevant Files

- `app/services/model_service.py`
- `app/services/forecast_service.py`
- `app/services/dataset_service.py`
- `app/services/openaq_service.py`
- `app/utils/timezone.py`
- `app/main.py`
- `app/core/config.py`
- `app/api/routes.py`
- `app/schemas/responses.py`
- `app/core/constants.py`
- `tests/test_model_service.py`
- `tests/test_forecast.py`
- `tests/test_dataset_service.py`
- `tests/test_timezone.py`
- `tests/test_health.py`
- `tests/test_cities.py`
- `tests/test_observations.py`
- `tests/test_forecast_routes.py`
- `tests/test_openapi.py`
- `tests/conftest.py`
- `tests/test_api_pytest.py`
- `tests/test_openaq_http.py`
- `tests/test_timezone_pytest.py`
- `requirements-dev.txt`

## Pending / Blocked Work

- Real model artifact and `models/model_info.json` are not present yet; waiting for Arshi to supply them.
- Real `data/clean_daily_data.csv` is not present/usable yet (currently empty).
- Forecast prediction wiring is implemented for the documented feature set; verify the real model's actual feature names and order once artifacts arrive.
- Real metadata field names may differ; parser already supports common aliases but should be checked against Arshi's actual `model_info.json`.
- Persistent daily forecast storage is not implemented; production multi-worker/restart consistency requires a persistent store and user approval before adding one.
- Confirm with Arshi the exact error-response envelope, field names, and detail messages for `404` and `503`; current Swagger `ErrorResponse` documents FastAPI's existing `{"detail": "..."}` behavior only.

## Next Session Checklist

1. Read this file and inspect current `git status` / tests.
2. Confirm whether real model, metadata, and CSV artifacts have been supplied.
3. Re-run tests before and after any changes:
   ```powershell
   .\venv\Scripts\python.exe -m pytest -q
   ```
4. If model artifacts arrive, verify their actual metadata keys and feature order against the supported feature builder.
5. Preserve the frozen API contract, missing-file behavior, and the documented persistent-storage limitation.
