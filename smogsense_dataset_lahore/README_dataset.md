# SmogSense AI — Lahore Dataset

City: **Lahore**
Station: **Model Town Lahore (OpenAQ location 4568423)**
Coordinates: 31.491676, 74.313288

This dataset uses measured PM2.5 readings from one station. Training and the live dashboard must use the same station.

## Files

| File | Description |
|---|---|
| `clean_daily_data.csv` | Daily averages for reliable days. Use this file for charts, history, and backend data. 510 rows. |
| `training_data.csv` | Features and target for model training. 391 rows. |
| `raw_archive/raw_hourly_pm25.csv` | Hourly PM2.5 readings as downloaded. Keep as an audit record. Do not send to the full team. |
| `raw_archive/raw_hourly_weather.csv` | Hourly weather as downloaded. Keep as an audit record. |

Extraction and cleaning code: `../extract_lahore_dataset.py`.
Training code: `../train_model.py`.

## Data Sources

- **PM2.5:** OpenAQ public S3 archive. Hourly measured readings in µg/m³. The public archive does not need an API key. Please credit OpenAQ and its data provider.
- **Weather:** Open-Meteo Historical Weather API (ERA5 reanalysis). Hourly temperature, humidity, and wind speed at the station coordinates. This is gridded weather data, not a local weather station. No API key is needed.
- **Live OpenAQ API:** The live API needs an API key. The key must stay only in the backend `.env` file on the server. Never put it in frontend code, GitHub, or group chat.

## Coverage

- Date range used: **2025-05-30 to 2026-12-04**
- Reliable daily rows in `clean_daily_data.csv`: **510 days** (2025-06-03 to 2026-12-04)
- 44 of 554 calendar days are missing. Reasons: station gaps and 39 partial days with fewer than 18 readings.
- Missing days were **not** filled or invented.
- Raw PM2.5 file: 12,359 hourly rows. One invalid row was removed by the valid-range rule.
- Weather file: 13,296 hourly rows (24 per day, complete).
- Readings per day in the clean file: minimum 18, median 24, maximum 24.
- PM2.5 daily average: mean 96.8, median 60.3, minimum 10.8, maximum 340.7 µg/m³.

## Cleaning Rules

1. Keep only PM2.5 readings between 0 and 2000 µg/m³. Negative values are impossible and are treated as errors (for example, -999).
2. Convert all times to `Asia/Karachi`.
3. Calculate one daily average for PM2.5, temperature, humidity, and wind speed.
4. Keep only days with **18 or more valid PM2.5 readings** (at least 75% of the day).
5. Do not fill missing days.

Final audit result (2026-12-19): no null values, no duplicate dates, and no negative PM2.5 values in the clean file.

## Clean Data Columns (`clean_daily_data.csv`)

| Column | Meaning |
|---|---|
| `date` | Local date (Asia/Karachi) |
| `city` | Lahore |
| `station_name` | Model Town Lahore |
| `source_name` | OpenAQ |
| `pm25_daily_avg` | Average PM2.5 for the day (µg/m³) |
| `temperature_c` | Average temperature (°C) |
| `humidity_percent` | Average humidity (%) |
| `wind_speed_kmh` | Average wind speed (km/h) |
| `readings_count` | Number of valid hourly readings that day |

## Training Data Columns (`training_data.csv`)

| Column | Meaning |
|---|---|
| `date` | Base date. In live use, this is the last complete day (`based_on_date`). |
| `city` | Lahore |
| `pm25_daily_avg` | PM2.5 average on the base date |
| `pm25_yesterday_avg` | PM2.5 average one day before the base date |
| `pm25_last_3_days_avg` | Average of base date and previous 2 days |
| `pm25_last_7_days_avg` | Average of base date and previous 6 days |
| `temperature_c` | Average temperature on the base date |
| `humidity_percent` | Average humidity on the base date |
| `wind_speed_kmh` | Average wind speed on the base date |
| `target_next_day_pm25` | **Target:** PM2.5 average on the next day |
| `target_date` | Always `date` + 1 day |

Rules:

- Features use only the base date and past days. No future data is used as a feature, so there is no leakage.
- A row is kept only when the previous 7 calendar days are all present and reliable.
- Rows: 391 (features from 2025-06-12 to 2026-12-03; targets up to 2026-12-04).
- No null values and no duplicate dates.

## Station Selection Audit (2026-12-19)

| Location ID | Station | Archive range | Decision |
|---|---|---|---|
| 8664 | US Consulate Lahore | Valid data ended Feb 2025, then only -999 | Rejected: not reporting |
| 1894641 | Clarity Lahore | Last file 2026-08-31, irregular readings | Rejected: stale |
| 4618814 | Gulberg III | Last file 2026-11-26 | Rejected: stopped earlier |
| 4698865 | Cantonment | Last file 2026-11-22, gaps | Rejected |
| 4555745 | Ravi Road | Last file 2026-11-25, gaps | Rejected |
| **4568423** | **Model Town Lahore** | **2025-05-30 to 2026-12-05, full recent coverage** | **Selected** |
| 4527035 | Civil Secretariat | To 2026-12-05, many gaps | Rejected |

The last file (2026-12-05) is partial, so the last complete day in the dataset is 2026-12-04. On demo day, the backend team must still check the latest reading with the live OpenAQ API.

## Model Status

Model v1 is trained, evaluated, and **active** (approved by Arshi on 2026-12-19).

- Winner: Linear Regression (StandardScaler + LinearRegression)
- Test MAE: 20.23 µg/m³ (baseline 24.02, Random Forest 22.48)
- Algorithms compared: persistence baseline, Linear Regression, and Random Forest Regressor. See the training report for why these were used and the full results.
- Active model file: `../models/active/model.joblib`
- Active model info: `../models/active/model_info.json`
- Full training report: `../models/training_report_model_v1.md`

The candidate copy is kept at `../models/candidates/model_v1.joblib` for record and rollback. Future model versions must follow the same rule: train as candidate first, then activate only after approval.

## Limitations

1. One station is not the whole city. This data is for Model Town station only.
2. Weather data is ERA5 reanalysis (gridded model data), averaged per day.
3. The test period is one time window, mostly winter smog season. MAE can change in other seasons.
4. Readings arrive roughly once per hour. Do not claim second-by-second live data.
5. Do not claim a sensor type. The archive file does not name the instrument.

## How to Refresh This Dataset

1. Back up the current CSV files and model first.
2. Keep the same column names, units, and date format.
3. Update the station and date settings at the top of `../extract_lahore_dataset.py` only if needed.
4. Run Script 1 again and re-check all audit numbers before replacing any file.
5. Run Script 2 (`../train_model.py`) to train a new candidate. Never overwrite the active model directly.
6. After approval, replace only the active model file and restart the backend. App code should not need changes if the columns and API remain the same.

For a new city: use a separate dataset folder, a separate station audit, and a separate model. Do not mix two cities in one training file.
