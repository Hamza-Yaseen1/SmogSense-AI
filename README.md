# 🌫️ SmogSense AI

**Next-day PM2.5 forecasting with transparent, measured data — no fake numbers, no stale forecasts.**

**Live Demo**: 🚀 [smogsense-kikxyml5w-hamzas-projects-391b30cd.vercel.app](https://smogsense-kikxyml5w-hamzas-projects-391b30cd.vercel.app)  
**Backend API**: 🚂 [smogsense-ai-production.up.railway.app](https://smogsense-ai-production.up.railway.app)

📍 Lahore live today · 🌍 Multi-city ready by config · 🤖 Human-approved machine learning

| | |
|---|---|
| 📊 **Dataset** | ✅ Updated & final (2026-12-26 build) — 528 reliable days, Lahore Model Town (combined stations) |
| 🤖 **Active model** | **v3 — Linear Regression** (StandardScaler + Linear Regression), approved by Arshi on 2026-12-26 |
| 🎯 **Test MAE** | **22.21 µg/m³** (baseline 25.78 · Random Forest 25.94) |
| 🔮 **Forecast** | Next-day daily-mean PM2.5, always shown with its `based_on_date` |

## ✨ Highlights

- 📊 **Measured data only** — hourly PM2.5 from the OpenAQ public archive + weather from Open-Meteo (ERA5). Missing days stay missing. Nothing is invented or filled.
- 🔁 **Automatic station failover** — Model Town CD Ground (4568423) is used until its last reliable day (2026-12-05), then Model Town A (6135320) takes over from 2026-12-06. Barki (4515157) is emergency-only and is honestly labelled if ever used.
- 🧠 **Simple model wins** — Linear Regression beat both the persistence baseline and Random Forest on the future test window. Chronological split, scaler inside the pipeline, no leakage.
- 🛡️ **Honest unavailable states** — if data or the model is missing, the app says "unavailable" instead of showing a made-up forecast.
- 🗣️ **People-friendly product** — history chart with real gaps, dashed forecast marker, freshness states (fresh / delayed / unavailable), an English + اردو planner (general information only — no medical or closure decisions), and a shareable alert card.

## 🔁 How It Works

1. 📥 **Script 1** downloads hourly PM2.5 (OpenAQ S3 archive) and hourly weather (Open-Meteo ERA5), converts everything to Asia/Karachi, and keeps only days with at least 18 readings.
2. 🧹 It applies the approved station chain (one value per day, never averaged) and writes `clean_daily_data.csv`, `training_data.csv`, and `build_report.json` — after backing up the previous files and passing quality checks.
3. 🧪 **Script 2** splits the data chronologically (80% train / 20% test), compares baseline vs Linear Regression vs Random Forest, and saves the winner as a **candidate only**.
4. ✅ The candidate is compared against the current active model on the **same** latest test window. Only after Arshi's approval is it copied to `models/active/` and recorded in the registry.
5. ⚙️ **Backend** loads the active model once at startup, serves history from `clean_daily_data.csv`, gets the latest observation live, builds the 7 features, and returns the forecast.
6. 🎨 **Frontend** shows everything through the backend API only — cards, charts, planner, and alert card. No model file in the browser, no direct OpenAQ calls.

## 📊 Dataset

| Station | Role | Used in this build |
|---|---|---|
| Model Town, CD Ground (4568423) | Primary | 2025-05-30 → 2026-12-05 (511 used days) |
| Model Town A (6135320) | Same-area backup | 2026-12-06 → 2026-12-22 (17 used days) |
| Barki, Lahore (4515157) | Emergency only | Checked, **not used** |

- Clean data: **528 reliable days** (2025-06-03 → 2026-12-22) · 44 of 572 calendar days missing (honest gaps, never filled)
- Training data: **409 rows** (features 2025-06-12 → 2026-12-21, targets up to 2026-12-22)
- Full documentation: [`smogsense_dataset_lahore/README_dataset.md`](smogsense_dataset_lahore/README_dataset.md) · Build proof: `build_report.json` + `raw_archive/daily_source_log.csv` (local)

## 🤖 Model — Why These Algorithms?

| Model | Test MAE (µg/m³) |
|---|---|
| Persistence baseline ("kal = aaj") | 25.78 |
| Random Forest (300 trees) | 25.94 |
| **Linear Regression v3 — ACTIVE** | **22.21** |

- The target is a continuous number (next-day PM2.5), so **regression** models are used — not a classifier.
- Linear Regression with StandardScaler is simple, stable, and interpretable on this small dataset (409 rows, 7 features) and gave the lowest error on the future test window.
- Random Forest was included as a nonlinear challenger; it performed worse, so it was not selected.
- Same-test champion check before activation: previous active v1 scored **22.22** on this same latest test vs v3's **22.21** — equal or slightly better, and v3 is trained on the latest combined data.
- Settings were fixed before comparison. No tuning was done by looking at test results. No leakage: features use the base day and past only, the scaler is inside the pipeline and fitted on training data only, and the split is chronological.
- Full proof: `models/training_report_model_v3.md` (v1/v2 reports kept as history).

## 🔌 API Endpoints

**Base URL**: `https://smogsense-ai-production.up.railway.app`

| Endpoint | What it returns |
|---|---|
| `GET /health` | Service health and `model_loaded` status |
| `GET /cities` | Available cities (read from config — never hardcode city names in the frontend) |
| `GET /cities/{city}/observations` | Daily history (`date`, `pm25_daily_avg`) from `clean_daily_data.csv`, with real gaps |
| `GET /cities/{city}/forecast` | Latest observation, next-day forecast, `based_on_date`, model name and MAE |
| `GET /compare` | Placeholder for now: "only one city available" |

Display rules: the forecast is fixed for the day and always shows `based_on_date`; the latest card updates hourly while the forecast card does not change during the day; freshness is ≤3h fresh, ≤24h delayed, older/error = unavailable. Never rely on color alone — always pair colors with text labels.

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Backend | FastAPI (Hamza) · Deployed on Render |
| Frontend | Next.js + React + Tailwind CSS + Recharts (Faraz) · Deployed on Vercel |
| Machine learning | scikit-learn, pandas, joblib — exact versions in `requirements_model.txt` |
| Data | OpenAQ public S3 archive + live API · Open-Meteo Historical Weather API (ERA5) |

## 👥 Team & Roles

| Person | Role | Owns |
|---|---|---|
| **Arshi** 👩‍💻 | **Data Science & Overall Lead** | Overall project lead · dataset design, build and audits · Script 1 & Script 2 · model training and comparison · **final approval for every model activation** · data/model documentation |
| **Hamza Yaseen** ⚙️ | Backend (FastAPI) | API endpoints · model loading and feature building · live OpenAQ integration (API key only in server `.env`) · configuration and env files · deployment and restarts · health checks |
| **Faraz** 🎨 | Frontend | Next.js/React UI · cards and charts from API data only · loading / error / delayed / unavailable states · planner and alert-card experience · accessibility (text + color, never color alone) |

**Team rule:** a new model is always trained as a candidate first, compared honestly on the same test window, and activated only after Arshi's approval. No automatic promotion, ever.

## 📁 Project Structure

| Path | Description |
|---|---|
| `README.md` | This document. GitHub displays it automatically. |
| `.gitignore` | Keeps secrets, raw data, training files, scripts, caches, and backups local only. Clean data and the active model are **not** ignored — the deployed server needs them. |
| `backend.env.example` / `frontend.env.example` | Settings templates (Hamza / Faraz). Real `.env` files are never committed. |
| `requirements_model.txt` | Exact package versions. The backend must match these. |
| `smogsense_dataset_lahore/clean_daily_data.csv` | Daily averages for reliable days (528 rows). History charts + backend data. Goes to GitHub. |
| `smogsense_dataset_lahore/README_dataset.md` | Full dataset documentation: sources, failover chain, cleaning rules, columns, limits, refresh steps. |
| `smogsense_dataset_lahore/build_report.json` | This build's proof: segments used, per-station coverage, last reliable dates, warnings. Goes to GitHub. |
| `smogsense_dataset_lahore/training_data.csv` | Training table (409 rows). Local only, listed in `.gitignore`. |
| `smogsense_dataset_lahore/raw_archive/` | Raw hourly downloads per station + per-date source log. Local audit only, listed in `.gitignore`. |
| `models/active/model.joblib` | **Active model (v3).** StandardScaler + Linear Regression in one pipeline file. Goes to GitHub. |
| `models/active/model_info.json` | Active model details: features, MAE, stations, versions, sample test row. |
| `models/candidates/model_v3.joblib` + `model_v3_info.json` | Candidate copy of the current active model (record & rollback). |
| `models/candidates/model_v1.*` / `model_v2.*` | Superseded candidate records (history & rollback). |
| `models/model_registry.json` | Version record: v3 = active, v1/v2 = superseded, with activation times. |
| `models/training_report_model_v3.md` | Current training proof (v1/v2 reports kept as history). |
| `extract_lahore_dataset.py` / `train_model.py` | Script 1 & Script 2 — Arshi-only offline tools, local only. The live app never runs them. |
| `SmogSense_AI_Project_Brief_Forge_Hack_2026.pdf` | Final project brief. |

## 🔌 Backend Integration (Hamza)

1. Install the exact versions in `requirements_model.txt`.
2. Copy `backend.env.example` to your backend `.env` and add your own OpenAQ API key there. Never commit the real `.env`.
3. Point the model path to `models/active/model.joblib` and the dataset path to `smogsense_dataset_lahore/clean_daily_data.csv` via settings. Load the model **once** at startup. Do not hardcode paths in code.
4. For a forecast: take the last complete day from the clean dataset (Asia/Karachi, ≥18 readings), calculate daily and rolling averages (yesterday, last 3 days, last 7 days), get base-day weather, and build a one-row table with the exact feature names from `models/active/model_info.json`. Then call `predict`.
5. Set the live-location setting to the current Model Town backup station (6135320 — see the dataset README), since the primary station stopped on 2026-12-05.
6. Test with the sample row in `models/active/model_info.json`. Expected prediction: **73.0416**. If you get the same result, the integration is correct.
7. If data or the model file is missing, return `model_loaded: false` and show a clear unavailable state. Never invent a forecast number.

## 🎨 Frontend Rules (Faraz)

- Use only the backend API. Never call OpenAQ from the browser. Never ship a model file to the frontend.
- Read the city list from `/cities` instead of hardcoding.
- Forecast card must show: forecast date, predicted PM2.5, unit, MAE, and "based on data up to" date.
- History chart: show real gaps. Show the forecast day as a separate dashed marker, never mixed into history as measured data.
- Required states: loading, error with retry, delayed-data warning, and unavailable.
- Planner (English + اردو): general information only — no medical advice, no school/office closure decisions. Alert card: a shareable summary built only from API data.

## 📈 Activation & Audit Record

- **v1** was trained as a candidate and activated after Arshi's approval on 2026-12-19 (MAE 20.23 on its original test window).
- **v3** followed the full gated process on 2026-12-26: combined dataset rebuilt with automatic station failover (previous files backed up first) → candidate trained → same-test comparison (v1 22.22 vs v3 22.21) → Arshi's approval → candidate copied to `models/active/` → status and registry updated (v1/v2 superseded) → load test **MATCH** on the sample row.
- Current audit: clean data 528 reliable days, no nulls, no duplicate dates, only days with ≥18 readings; training data 409 rows, no nulls, target always the next day; per-date source station verified in `build_report.json` / `daily_source_log.csv`; leakage check passed (past-only features, scaler inside pipeline, chronological split).

## ⚠️ Limitations — Honest Notes

- 🌍 **One city with data today.** Lahore is the example; Karachi/Islamabad are coming-soon slots. Each new city needs its own station audit, dataset folder, and model — cities are never mixed in one training file.
- 📍 **Model Town area, not the whole city** — and since 2026-12-06 it is a documented switch between two nearby sensors. Always check `station_name` per date.
- 🔮 **Next-day daily mean only** — not an hourly or intraday forecast, and not a health or emergency decision tool.
- ❄️ **One test window, mostly winter smog season** — MAE can change in other seasons. Retrain and re-compare before trusting new conditions.
- 🌡️ **Weather is ERA5 reanalysis** (gridded model data), not a local weather station. Live base-day weather must keep the same units.
- 🕐 **Hourly readings, not second-by-second live.** Freshness states (fresh / delayed / unavailable) are part of the product.
- 🔒 **Manual, gated refresh** — dataset/model updates are deliberate, backed up, compared on the same test, and approved by a human. The candidate never activates itself.

## 🔮 Future Roadmap

- 🌍 Add cities one by one (own audit → own dataset → own candidate → approval), driven by config so the same page updates per selected city.
- 🔁 Post-hackathon: semi-automated refresh pipeline with the same approval gate — automation may prepare a candidate, never promote it.
- 📡 Improve station coverage where audits pass, keeping the failover chain transparent in every build report.

## 🙏 Credits

- PM2.5 data: **OpenAQ** public archive and live API (please credit OpenAQ and its data providers).
- Weather data: **Open-Meteo** Historical Weather API (ERA5 reanalysis).
- Built for **Forge Hack 2026** by Arshi, Hamza Yaseen, and Faraz — for clearer, more honest air-quality information on smoggy days. 🌫️