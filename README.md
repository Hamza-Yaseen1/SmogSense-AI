<<<<<<< HEAD
# SmogSense AI — Project README

## Status

- Dataset: **final** (Lahore, Model Town station, OpenAQ location 4568423)
- Model v1: **active** (approved by Arshi on 2026-12-19)
- Winner: Linear Regression, test MAE **20.23 µg/m³** (baseline 24.02)
- Active model file: `models/active/model.joblib`

## Why These Algorithms?

- The project brief required comparing a persistence baseline, Linear Regression and Random Forest Regressor on measured results.
- The target is a continuous number (next-day PM2.5 in µg/m³), so regression models were used — not a classifier.
- Winner by test MAE: **Linear Regression (20.23)** vs baseline (24.02) and Random Forest (22.48). Lower MAE is better.
- Linear Regression with StandardScaler is simple and stable on this small dataset (391 rows, 7 features) and gave the lowest error, so it was selected and activated.
- Random Forest was included as a nonlinear challenger; it performed worse on the future test window, so it was not selected.
- Model settings were fixed before comparison. No tuning was done by looking at test results. Full proof: `models/training_report_model_v1.md`.

## What Is in This Project

| Path | Description |
|---|---|
| `README.md` | This document. GitHub will display it automatically. |
| `.gitignore` | GitHub ignore rules. Keeps secrets, raw data, training files, scripts, caches, and backups local only. Clean data and the active model are **not** ignored, because the deployed server needs them. |
| `backend.env.example` | Backend settings template (Hamza). Copy to `.env`; add your own API key there only. |
| `frontend.env.example` | Frontend settings template (Faraz). No secret in this file. |
| `requirements_model.txt` | Exact package versions. Backend must match these. |
| `extract_lahore_dataset.py` | Script 1 (Arshi only, local): builds the dataset from the public OpenAQ archive and Open-Meteo weather. |
| `train_model.py` | Script 2 (Arshi only, local): compares baseline, Linear Regression, and Random Forest; saves the winner as a candidate. |
| `SmogSense_AI_Project_Brief_Forge_Hack_2026.pdf` | Final project brief. |
| `smogsense_dataset_lahore/clean_daily_data.csv` | Daily averages for reliable days (510 rows). Use for history charts and backend data. This file goes to GitHub. |
| `smogsense_dataset_lahore/README_dataset.md` | Full dataset documentation: sources, cleaning rules, columns, limits, refresh steps. |
| `smogsense_dataset_lahore/training_data.csv` | Training table (391 rows). Local record only, listed in `.gitignore`. |
| `smogsense_dataset_lahore/raw_archive/` | Raw hourly downloads. Local audit record only, listed in `.gitignore`. |
| `models/active/model.joblib` | **Active model file.** StandardScaler + Linear Regression in one pipeline file. This file goes to GitHub. |
| `models/active/model_info.json` | Active model details: features, MAE, station, versions, and a sample test row with expected prediction. |
| `models/candidates/model_v1.joblib` | Candidate copy kept for record and rollback (identical to the active file). |
| `models/candidates/model_v1_info.json` | Candidate info kept for record. |
| `models/model_registry.json` | Model version record (v1 status: active). |
| `models/training_report_model_v1.md` | Training results, why these algorithms were compared, and limitations. |

Local-only files are never given to the team and never pushed to GitHub. Scripts 1 and 2 are offline Arshi-only tools. The live app never runs them.

## Team Roles

- **Arshi — Data Science & Overall Lead:** overall project lead, dataset, model files, scripts, and approval for model activation.
- **Hamza — Backend (FastAPI):** loads the model, gets live data, builds features, serves the API, deploys.
- **Faraz — Frontend:** shows API data only (cards and charts). No direct OpenAQ calls. No model file in the browser.

## Backend Integration (Hamza)

1. Install the exact versions in `requirements_model.txt`.
2. Copy `backend.env.example` to your backend `.env`. Add your own OpenAQ API key there. Never commit the real `.env` file.
3. The active model is already at `models/active/model.joblib` and the `.env` template already points to it. Load the model **once** when the backend starts. Do not hardcode the model path in code.
4. For a forecast: get the last complete day from OpenAQ (Asia/Karachi, valid readings only, at least 18 readings), calculate the daily and rolling averages, get the base-day weather, and build a one-row table with the exact feature names in `models/active/model_info.json`. Then call `predict`.
5. Test with the sample row in `models/active/model_info.json`. Expected prediction: **59.0828**. If you get the same result, the integration is correct.
6. If the model file is missing, return `model_loaded: false` and show a clear unavailable state. Never invent a forecast number.

API endpoints to implement:

- `GET /health`
- `GET /cities`
- `GET /cities/{city}/observations` — daily history points (`date`, `pm25_daily_avg`) from `smogsense_dataset_lahore/clean_daily_data.csv`
- `GET /cities/{city}/forecast` — latest observation, forecast, `based_on_date`, model name and MAE from the active model info file
- `GET /compare` — placeholder: “only one city available” for now

Display rules:

- The forecast is fixed for the day and is based on the last complete day. Always show `based_on_date`.
- The latest-reading card updates with new hourly data. The forecast card does not change during the day.
- Freshness: up to 3 hours = fresh; up to 24 hours = delayed; older or error = unavailable.
- Read city, station, and model paths from settings/config. Do not hardcode “Lahore” or the model name in backend or frontend code, so a new city can be added by config and files only.

## Frontend Rules (Faraz)

- Use only the backend API. Never call OpenAQ from the browser. Never use a model file in the frontend.
- Read the city list from `/cities` instead of hardcoding city names.
- Forecast card must show: forecast date, predicted PM2.5, unit, MAE, and “based on data up to” date.
- History chart: show real gaps. Show the forecast day as a separate dashed marker, never mixed into history as measured data.
- Required states: loading, error with retry, delayed-data warning, and unavailable.
- Never rely on color alone. Always pair colors with text labels.

## Activation Record

Model v1 was trained as a candidate, then activated after approval by Arshi on 2026-12-19:

1. `models/candidates/model_v1.joblib` was copied to `models/active/model.joblib` (identical file, hash verified).
2. Active info was saved at `models/active/model_info.json` with status `active`.
3. `models/model_registry.json` was updated to active with the activation time.

For future versions, follow the same rule: train as candidate first, compare honestly, activate only after Arshi approval, then commit the new active file to GitHub and redeploy/restart the backend.

## Audit Summary (2026-12-19)

- Clean data: 510 reliable days, no nulls, no duplicate dates, no negative values.
- Training data: 391 rows, no nulls, target date is always the next day.
- Independent recomputation from raw files matched the clean and training files (max difference about 1e-13).
- Leakage check passed: features use base day and past data only; the scaler is inside the pipeline and fitted on training data only; the split is chronological.
- Model load test passed: sample prediction matches the expected value exactly.

## Limitations

- One station is not the whole city.
- One test window (mostly winter season), so MAE can change by season.
- Weather in training is ERA5 reanalysis. In live use, use observed/archived weather for the base day where possible and keep the same units.
- Readings arrive roughly hourly, not second by second.
=======
This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
>>>>>>> backup-frontend-main
