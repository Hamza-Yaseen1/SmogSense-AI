# Training Report — model_v1

- Trained at (UTC): 2026-12-26T17:31:49.913821+00:00
- Status: **candidate_pending_review**
- Dataset: `training_data.csv` (509 rows) — Model Town Lahore, OpenAQ location 4568423
- Train: 407 rows, 2025-06-04 to 2026-08-24
- Test: 102 rows, 2026-08-25 to 2026-12-04 (targets 2026-08-26 to 2026-12-05)
- Split rule: chronological (purana train, naya test), random split nahi

## Results (MAE kam = behtar)

| Method | MAE (µg/m³) | RMSE (µg/m³) |
|---|---|---|
| Baseline (kal = aaj) | 21.26 | 29.76 |
| Linear Regression | 18.60 | 26.47 |
| Random Forest | 20.04 | 31.19 |

**Test MAE ke hisab se winner: Linear Regression** (MAE 18.60)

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
Input: {"pm25_daily_avg": 63.93181818181818, "pm25_yesterday_avg": 47.3, "pm25_last_3_days_avg": 39.744444444444476, "pm25_last_7_days_avg": 39.287185743862764, "temperature_c": 32.275, "humidity_percent": 66.16666666666667, "wind_speed_kmh": 4.216666666666667}
Expected prediction: 64.8052

## Versions
- python 3.13.7, scikit-learn 1.8.0, joblib 1.5.2, pandas 2.3.3

## Limitations
- Ek hi station (Model Town Lahore) — poora sheher nahi
- Ek hi chronological test window — test period zyada tar sardiyon ka hai, is liye MAE mausam ke sath badal sakta hai
- Model abhi candidate hai. Active tab hoga jab Arshi approve karegi (candidate -> models/active copy + model_info update + backend restart)
