# SmogSense AI — Lahore Dataset

City: **Lahore**
Stations (approved failover chain, in priority order):
1. **Model Town, CD Ground (OpenAQ location 4568423)** — primary. Coordinates: 31.491676, 74.313288
2. **Model Town A (OpenAQ location 6135320)** — same-area backup. Coordinates: 31.4784, 74.3238
3. **Barki, Lahore (OpenAQ location 4515157)** — emergency city station, last in chain only.

This dataset uses measured PM2.5 readings with an automatic station failover. The first station is used while it keeps reporting reliable days. When it stops, the dataset continues from the next approved station. Each date has exactly one station value, never an average of two stations. The exact source station of every date is recorded in the `station_name` column and in `raw_archive/daily_source_log.csv`.

## Files

| File | Description |
|---|---|
| `clean_daily_data.csv` | Daily averages for reliable days. Use this file for charts, history, and backend data. 528 rows. Goes to GitHub. |
| `training_data.csv` | Features and target for model training. 409 rows. Local record only, listed in `.gitignore`. |
| `build_report.json` | Report of this exact build: segments used, per-station coverage, last reliable dates, and warnings. Goes to GitHub. |
| `raw_archive/daily_source_log.csv` | Per-date source station (date, location_id, station_name, PM2.5, readings). Audit record only. |
| `raw_archive/station_<location_id>/raw_hourly_pm25.csv` | Hourly PM2.5 readings as downloaded, per station. Audit record. Do not send to the full team. |
| `raw_archive/station_<location_id>/raw_hourly_weather.csv` | Hourly weather as downloaded, per station. Audit record. |

Extraction and cleaning code: `../extract_lahore_dataset.py`.
Training code: `../train_model.py`.

## Data Sources

- **PM2.5:** OpenAQ public S3 archive. Hourly measured readings in µg/m³. The public archive does not need an API key. Please credit OpenAQ and its data provider.
- **Failover rule:** stations are checked in the priority order above. In this build, Model Town CD Ground (4568423) is used up to its last reliable day, 2026-12-05. From 2026-12-06 the dataset continues with Model Town A (6135320). Barki (4515157) was checked as emergency backup only and is **not used** in this build. If the emergency station is ever used, those dates carry its own `station_name` label and must be checked before training.
- **Weather:** Open-Meteo Historical Weather API (ERA5 reanalysis). Hourly temperature, humidity, and wind speed at each segment station's coordinates, averaged per day. This is gridded weather data, not a local weather station. No API key is needed.
- **Live OpenAQ API:** The live API needs an API key. The key must stay only in the backend `.env` file on the server. Never put it in frontend code, GitHub, or group chat.

## Coverage

- Date range used: **2025-05-30 to 2026-12-22** (end date is automatic: last complete day in Asia/Karachi at build time)
- Reliable daily rows in `clean_daily_data.csv`: **528 days** (2025-06-03 to 2026-12-22)
- 44 of 572 calendar days are missing. Reasons: station gaps and partial days with fewer than 18 readings.
- Missing days were **not** filled or invented.
- Segment used days: Model Town CD Ground 511 days (up to 2026-12-05), then Model Town A 17 days (2026-12-06 to 2026-12-22, all reliable).
- Archive files checked in this build: CD Ground 550 files (last reliable 2026-12-05), Model Town A 300 files (last reliable 2026-12-22), Barki emergency check 528 files (not used). Details: `build_report.json`.
- Readings per day in the clean file: minimum 18, median 24, maximum 24.
- PM2.5 daily average: mean 98.0, median 62.0, minimum 10.8, maximum 340.7 µg/m³.

## Cleaning Rules

1. Keep only PM2.5 readings between 0 and 2000 µg/m³. Negative values are impossible and are treated as errors (for example, -999).
2. Convert all times to `Asia/Karachi`.
3. Calculate one daily average for PM2.5, temperature, humidity, and wind speed.
4. Keep only days with **18 or more valid PM2.5 readings** (at least 75% of the day).
5. Do not fill missing days.
6. One value per day from the approved station chain only (segment rule). Two stations are never averaged for the same day, and a partial day inside a segment stays a gap instead of being filled from another station.

Final audit result (2026-12-26 build): the script's quality gates passed before saving — no null values, no duplicate dates, and only days with at least 18 readings in the clean file. Previous files are backed up in `backups/dataset_backup_<timestamp>/` before any new file is written.

## Clean Data Columns (`clean_daily_data.csv`)

| Column | Meaning |
|---|---|
| `date` | Local date (Asia/Karachi) |
| `city` | Lahore |
| `station_name` | Source station of that date (Model Town, CD Ground up to 2026-12-05, then Model Town A) |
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
- Rows: 409 (features from 2025-06-12 to 2026-12-21; targets up to 2026-12-22).
- No null values and no duplicate dates.

## Station Selection Audit

| Location ID | Station | Archive range | Decision |
|---|---|---|---|
| 8664 | US Consulate Lahore | Valid data ended Feb 2025, then only -999 | Rejected: not reporting |
| 1894641 | Clarity Lahore | Last file 2026-08-31, irregular readings | Rejected: stale |
| 4618814 | Gulberg III | Last file 2026-11-26 | Rejected: stopped earlier |
| 4698865 | Cantonment | Last file 2026-11-22, gaps | Rejected |
| 4555745 | Ravi Road | Last file 2026-11-25, gaps | Rejected |
| **4568423** | **Model Town, CD Ground** | **2025-05-30 to 2026-12-05, full recent coverage, then stopped** | **Selected (primary)** |
| **6135320** | **Model Town A (LHE-6105251)** | **2025-11-18 to 2026-12-22, still reporting** | **Selected (same-area backup, segment from 2026-12-06)** |
| 4515157 | Barki, Lahore | To 2026-12-22, still reporting | Emergency only (last in chain), not used in this build |
| 4527035 | Civil Secretariat | To 2026-12-05, many gaps | Rejected |

The last reliable day of the primary station is 2026-12-05. The combined dataset continues with Model Town A from 2026-12-06, so the last complete day in this build is 2026-12-22. On demo day, the backend team must still check the latest reading with the live OpenAQ API.

## Model Status

Model v3 is trained, evaluated, and **active** (approved by Arshi on 2026-12-26).

- Winner: Linear Regression (StandardScaler + LinearRegression)
- Test MAE: 22.21 µg/m³ (baseline 25.78, Random Forest 25.94) on the latest test window
- Same-test check before activation: previous active v1 scored 22.22 on this same latest test, so v3 is equal or slightly better and is trained on the latest combined data.
- Algorithms compared: persistence baseline, Linear Regression, and Random Forest Regressor. See the training report for why these were used and the full results.
- Active model file: `../models/active/model.joblib`
- Active model info: `../models/active/model_info.json`
- Full training report: `../models/training_report_model_v3.md`

The v3 candidate copy is kept at `../models/candidates/model_v3.joblib` for record and rollback. The older v1 and v2 candidates are kept as superseded records. Future model versions must follow the same rule: train as candidate first, then activate only after approval.

## Limitations

1. This is not the whole city and not even one single sensor for the full period: it is the Model Town area with a documented station switch on 2026-12-06. Always check `station_name` per date.
2. Weather data is ERA5 reanalysis (gridded model data), averaged per day.
3. The test period is one time window, mostly winter smog season. MAE can change in other seasons.
4. Readings arrive roughly once per hour. Do not claim second-by-second live data.
5. Do not claim a sensor type. The archive file does not name the instrument.

## How to Refresh This Dataset

1. Back up the current CSV files and model first. Script 1 now does this automatically for the dataset files (`backups/dataset_backup_<timestamp>/`) before writing anything new.
2. Keep the same column names, units, and date format.
3. Station and date settings: the end date is automatic (last complete day, Asia/Karachi; optional command-line date `YYYY-MM-DD` overrides it). Change the approved station chain in Script 1 only if a new station has been audited and approved.
4. Run Script 1 again and re-check `build_report.json` (segments, last reliable dates, warnings) and all audit numbers before replacing any file.
5. Run Script 2 (`../train_model.py`) to train a new candidate. Never overwrite the active model directly.
6. Compare the new candidate against the current active model on the same latest test window (last 20% of the training file).
7. After approval only: copy the candidate `.joblib` and info file to `models/active/`, then update the status in the active info file and in `models/model_registry.json` (new version becomes active, previous versions become superseded). Restart the backend. App code should not need changes if the columns and API remain the same.

For a new city: use a separate dataset folder, a separate station audit, and a separate model. Do not mix two cities in one training file.