# Training Report — model_v2

- Trained at (UTC): 2026-12-25T20:25:50.518172+00:00
- Status: **candidate_pending_review**
- Dataset: `training_data.csv` (409 rows) — Model Town Lahore (combined: Model Town, CD Ground, Model Town A), OpenAQ location 4568423
- Train: 327 rows, 2025-06-12 to 2026-09-30
- Test: 82 rows, 2026-10-01 to 2026-12-21 (targets 2026-10-02 to 2026-12-22)
- Split rule: chronological (purana train, naya test), random split nahi

## Results (MAE kam = behtar)

| Method | MAE (µg/m³) | RMSE (µg/m³) |
|---|---|---|
| Baseline (kal = aaj) | 25.78 | 34.74 |
| Linear Regression | 22.21 | 31.23 |
| Random Forest | 25.94 | 37.06 |

**Test MAE ke hisab se winner: Linear Regression** (MAE 22.21)

## Features (model inputs, exact order)
`pm25_daily_avg`
`pm25_yesterday_avg`
`pm25_last_3_days_avg`
`pm25_last_7_days_avg`
`temperature_c`
`humidity_percent`
`wind_speed_kmh`

Target: `target_next_day_pm25` (agle din ka daily average PM2.5)

## Sample integration check (Hamza ke liye)
Input: {"pm25_daily_avg": 62.65, "pm25_yesterday_avg": 57.0375, "pm25_last_3_days_avg": 56.684722222222206, "pm25_last_7_days_avg": 63.64642857142858, "temperature_c": 28.570833333333336, "humidity_percent": 69.0, "wind_speed_kmh": 3.7291666666666665}
Expected prediction: 73.0416

## Versions
- python 3.14.2, scikit-learn 1.8.0, joblib 1.5.3, pandas 3.0.2

## Limitations
- Ek hi station (Model Town Lahore (combined: Model Town, CD Ground, Model Town A)) — poora sheher nahi
- Ek hi chronological test window — test period zyada tar sardiyon ka hai, is liye MAE mausam ke sath badal sakta hai
- Model abhi candidate hai. Active tab hoga jab Arshi approve karegi (candidate -> models/active copy + model_info update + backend restart)
