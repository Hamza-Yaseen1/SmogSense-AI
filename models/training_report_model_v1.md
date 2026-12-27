# Training Report — Model v1

- Trained at (UTC): 2026-12-19T20:10:42.749702+00:00
- Status at training: candidate (pending review)
- **Current status: active** — approved by Arshi on 2026-12-19. Active file: `models/active/model.joblib`. Active info: `models/active/model_info.json`.
- Dataset: `training_data.csv` (391 rows) — Model Town Lahore, OpenAQ location 4568423
- Train: 312 rows, 2025-06-12 to 2026-09-15
- Test: 79 rows, 2026-09-16 to 2026-12-03 (targets 2026-09-17 to 2026-12-04)
- Split rule: chronological split (old data for training, new data for testing). No random split.

## Results

Lower MAE is better. MAE unit: µg/m³.

| Method | MAE | RMSE |
|---|---:|---:|
| Baseline (next day = base day) | 24.02 | 32.83 |
| **Linear Regression** | **20.23** | **28.60** |
| Random Forest | 22.48 | 33.11 |

**Winner by test MAE: Linear Regression** (StandardScaler + LinearRegression pipeline).

Model settings were fixed before comparison. No tuning was done by looking at test results.

## Why These Algorithms?

- The project brief required a comparison of persistence baseline vs Linear Regression vs Random Forest.
- The target is a continuous number (next-day PM2.5), so regression models were used. Random Forest Regressor was used, not a classifier.
- Linear Regression (with StandardScaler) is simple and stable for this small dataset (391 rows, 7 features), and it gave the lowest test MAE.
- Random Forest was included as a stronger nonlinear challenger. It performed worse on the future test window, so it was not selected.

## Features Used by the Model

In this exact order:

1. `pm25_daily_avg`
2. `pm25_yesterday_avg`
3. `pm25_last_3_days_avg`
4. `pm25_last_7_days_avg`
5. `temperature_c`
6. `humidity_percent`
7. `wind_speed_kmh`

Target: `target_next_day_pm25` — the next day's daily average PM2.5.

Features use only the base date and past data. There is no future leakage.

## Sample Integration Check

The backend team can use this sample row to test the integration. The input is a table with one row and the exact column names above.

Input:

```json
{"pm25_daily_avg": 52.05833333333334, "pm25_yesterday_avg": 43.65833333333333, "pm25_last_3_days_avg": 45.00277777777776, "pm25_last_7_days_avg": 48.264880952380956, "temperature_c": 28.804166666666664, "humidity_percent": 73.58333333333333, "wind_speed_kmh": 4.4875}
```

Expected prediction: **59.0828** µg/m³

If the backend gives the same result, the integration is correct.

## Versions Used

- Python 3.13.18
- scikit-learn 1.6.1
- joblib 1.5.3
- pandas 2.2.3
- numpy 2.3.5

The backend must use matching versions to load this model safely. See `requirements_model.txt`.

## Limitations

- Only one station (Model Town Lahore). This is not a whole-city average.
- Only one chronological test window. The test period is mostly winter smog season, so MAE may be different in other seasons.
- At training time this model was a candidate. It was activated only after approval by Arshi. See `models/active/model_info.json` for the current status.
