
"""
SmogSense AI - Script 2: Model Training (Candidat
Ye script sirf TRAINING karti hai. Ye active model ko automatically replace nahi karti.
Flow:
  training_data.csv -> chronological split (80% train, 20% test)
  -> Baseline (kal = aaj) vs Linear Regression vs Random Forest compare
  -> Agar best ML model baseline se behtar ho to candidate save hota hai:
     models/candidates/model_v<N>.joblib
  -> models/model_registry.json mein entry add hoti hai (status: candidate_pending_review)
  -> models/training_report_v<N>.md mein poora result likha jata hai

Active promotion Arshi ki approval ke baad alag step hai (candidate -> active copy).
"""
import json, os, sys
from datetime import datetime, timezone
import pandas as pd
import joblib, sklearn
from sklearn.linear_model import LinearRegression
from sklearn.ensemble import RandomForestRegressor
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import mean_absolute_error, mean_squared_error

ROOT = os.path.dirname(os.path.abspath(__file__))
DATA_CSV = os.path.join(ROOT, "training-data.csv")
CLEAN_CSV = os.path.join(ROOT, "smogsense_dataset_lahore", "clean_daily_data.csv")
MODELS_DIR = ROOT
CAND_DIR = os.path.join(MODELS_DIR, "candidates")
os.makedirs(CAND_DIR, exist_ok=True)

FEATURES = [
    "pm25_daily_avg",
    "pm25_yesterday_avg",
    "pm25_last_3_days_avg",
    "pm25_last_7_days_avg",
    "temperature_c",
    "humidity_percent",
    "wind_speed_kmh",
]
TARGET = "target_next_day_pm25"
STATION = {"station_name": "Model Town Lahore", "location_id": 4568423,
           "source_name": "OpenAQ", "city": "Lahore"}

def next_version():
    reg_path = os.path.join(MODELS_DIR, "model_registry.json")
    n = 1
    if os.path.exists(reg_path):
        try:
            reg = json.load(open(reg_path, encoding="utf-8"))
            if isinstance(reg, list) and reg:
                n = len(reg) + 1
        except Exception:
            pass
    # also avoid overwriting existing candidate files
    while os.path.exists(os.path.join(CAND_DIR, f"model_v{n}.joblib")):
        n += 1
    return n

def main():
    # Read clean daily data and generate features
    if not os.path.exists(DATA_CSV):
        clean = pd.read_csv(CLEAN_CSV, parse_dates=["date"])
        clean = clean.sort_values("date").reset_index(drop=True)
        
        # Generate features
        clean["pm25_yesterday_avg"] = clean["pm25_daily_avg"].shift(1)
        clean["pm25_last_3_days_avg"] = clean["pm25_daily_avg"].rolling(3, min_periods=1).mean().shift(1)
        clean["pm25_last_7_days_avg"] = clean["pm25_daily_avg"].rolling(7, min_periods=1).mean().shift(1)
        clean["target_next_day_pm25"] = clean["pm25_daily_avg"].shift(-1)
        clean["target_date"] = clean["date"] + pd.Timedelta(days=1)
        
        df = clean[["date", "city", "pm25_daily_avg", "pm25_yesterday_avg", "pm25_last_3_days_avg",
                    "pm25_last_7_days_avg", "temperature_c", "humidity_percent", "wind_speed_kmh",
                    "target_next_day_pm25", "target_date"]].dropna()
        df.to_csv(DATA_CSV, index=False)
    else:
        df = pd.read_csv(DATA_CSV, parse_dates=["date", "target_date"])
    
    df = df.sort_values("date").reset_index(drop=True)

    # --- quality gates (fail fast, galat data par train nahi hoga) ---
    assert list(df.columns) == ["date", "city", "pm25_daily_avg", "pm25_yesterday_avg",
                                "pm25_last_3_days_avg", "pm25_last_7_days_avg", "temperature_c",
                                "humidity_percent", "wind_speed_kmh", "target_next_day_pm25", "target_date"], "columns mismatch"
    assert df[FEATURES + [TARGET]].isna().sum().sum() == 0, "training data mein nulls hain"
    assert not df["date"].duplicated().any(), "duplicate dates hain"
    assert ((df["target_date"] - df["date"]).dt.days == 1).all(), "target_date = date+1 nahi hai"

    # --- chronological split: purana train, naya test (random split kabhi nahi) ---
    n_train = int(len(df) * 0.8)
    train, test = df.iloc[:n_train], df.iloc[n_train:]
    Xtr, ytr = train[FEATURES], train[TARGET]
    Xte, yte = test[FEATURES], test[TARGET]

    def metrics(y_true, y_pred):
        return {"mae": float(mean_absolute_error(y_true, y_pred)),
                "rmse": float(mean_squared_error(y_true, y_pred) ** 0.5)}

    # --- baseline: kal ka andaza = aaj (feature day) ka PM2.5 ---
    base_pred = test["pm25_daily_avg"].values
    baseline = metrics(yte, base_pred)

    # --- candidate models (fixed settings, test dekh kar tuning nahi) ---
    lr = Pipeline([("scaler", StandardScaler()), ("model", LinearRegression())])
    lr.fit(Xtr, ytr)
    lr_m = metrics(yte, lr.predict(Xte))

    rf = RandomForestRegressor(n_estimators=300, random_state=42, n_jobs=-1)
    rf.fit(Xtr, ytr)
    rf_m = metrics(yte, rf.predict(Xte))

    candidates = {
        "Linear Regression": (lr, lr_m, "StandardScaler + LinearRegression"),
        "Random Forest": (rf, rf_m, "RandomForestRegressor(n_estimators=300, random_state=42)"),
    }
    best_name = min(candidates, key=lambda k: candidates[k][1]["mae"])
    best_model, best_m, best_desc = candidates[best_name]
    v = next_version()
    version = f"model_v{v}"
    now = datetime.now(timezone.utc).isoformat()

    # sample row (Hamza integration check ke liye): pehli test row
    sample_input = {f: float(Xte.iloc[0][f]) for f in FEATURES}
    sample_pred = float(best_model.predict(pd.DataFrame([sample_input], columns=FEATURES))[0])

    info = {
        "contract_version": "model_info_v1",
        "candidate_version": version,
        "status": "candidate_pending_review",
        "selected_by_test_mae": best_name,
        "model_description": best_desc,
        "selected_model_mae": best_m["mae"],
        "selected_model_rmse": best_m["rmse"],
        "baseline_mae": baseline["mae"],
        "baseline_rmse": baseline["rmse"],
        "linear_regression_mae": lr_m["mae"],
        "random_forest_mae": rf_m["mae"],
        "trained_at_utc": now,
        "dataset_file": "smogsense_dataset_lahore/training_data.csv",
        "dataset_rows": int(len(df)),
        "train_rows": int(len(train)),
        "test_rows": int(len(test)),
        "train_period": [str(train["date"].min().date()), str(train["date"].max().date())],
        "test_period": [str(test["date"].min().date()), str(test["date"].max().date())],
        "test_target_period": [str(test["target_date"].min().date()), str(test["target_date"].max().date())],
        "feature_columns": FEATURES,
        "target_column": TARGET,
        "input_format": "pandas DataFrame with exact column names in feature_columns order",
        "station": STATION,
        "versions": {
            "python": sys.version.split()[0],
            "scikit-learn": sklearn.__version__,
            "joblib": joblib.__version__,
            "pandas": pd.__version__,
        },
        "sample_input": sample_input,
        "sample_expected_prediction": sample_pred,
        "candidate_file": f"models/candidates/{version}.joblib",
        "note": "Ye candidate hai, active nahi. Arshi ki approval ke baad models/active mein copy hoga.",
    }

    saved = False
    if best_m["mae"] < baseline["mae"]:
        joblib.dump(best_model, os.path.join(CAND_DIR, f"{version}.joblib"))
        saved = True
        info["status"] = "candidate_pending_review"
    else:
        info["status"] = "rejected_baseline_better"
        info["note"] = "ML models baseline ko nahi hara sakay; koi candidate file save nahi hui."

    # model_info file (candidate ke sath)
    with open(os.path.join(CAND_DIR, f"{version}_info.json"), "w", encoding="utf-8") as f:
        json.dump(info, f, indent=2, ensure_ascii=False)

    # registry (purane models ka record, kabhi delete nahi hota)
    reg_path = os.path.join(MODELS_DIR, "model_registry.json")
    registry = []
    if os.path.exists(reg_path):
        try:
            registry = json.load(open(reg_path, encoding="utf-8"))
        except Exception:
            registry = []
    registry.append({
        "version": version, "status": info["status"], "trained_at_utc": now,
        "model_type": best_name, "mae": best_m["mae"], "baseline_mae": baseline["mae"],
        "dataset_rows": int(len(df)), "train_period": info["train_period"],
        "test_period": info["test_period"], "file_saved": saved,
        "file": info["candidate_file"] if saved else None,
    })
    with open(reg_path, "w", encoding="utf-8") as f:
        json.dump(registry, f, indent=2, ensure_ascii=False)

    # report
    report = f"""# Training Report — {version}

- Trained at (UTC): {now}
- Status: **{info['status']}**
- Dataset: `training_data.csv` ({len(df)} rows) — {STATION['station_name']}, OpenAQ location {STATION['location_id']}
- Train: {len(train)} rows, {info['train_period'][0]} to {info['train_period'][1]}
- Test: {len(test)} rows, {info['test_period'][0]} to {info['test_period'][1]} (targets {info['test_target_period'][0]} to {info['test_target_period'][1]})
- Split rule: chronological (purana train, naya test), random split nahi

## Results (MAE kam = behtar)

| Method | MAE (µg/m³) | RMSE (µg/m³) |
|---|---|---|
| Baseline (kal = aaj) | {baseline['mae']:.2f} | {baseline['rmse']:.2f} |
| Linear Regression | {lr_m['mae']:.2f} | {lr_m['rmse']:.2f} |
| Random Forest | {rf_m['mae']:.2f} | {rf_m['rmse']:.2f} |

**Test MAE ke hisab se winner: {best_name}** (MAE {best_m['mae']:.2f})

## Features (model inputs, exact order)
{chr(10).join('`%s`' % f for f in FEATURES)}

Target: `{TARGET}` (agle din ka daily average PM2.5)

## Sample integration check (Hamza ke liye)
Input: {json.dumps(sample_input)}
Expected prediction: {sample_pred:.4f}

## Versions
- python {info['versions']['python']}, scikit-learn {info['versions']['scikit-learn']}, joblib {info['versions']['joblib']}, pandas {info['versions']['pandas']}

## Limitations
- Ek hi station ({STATION['station_name']}) — poora sheher nahi
- Ek hi chronological test window — test period zyada tar sardiyon ka hai, is liye MAE mausam ke sath badal sakta hai
- Model abhi candidate hai. Active tab hoga jab Arshi approve karegi (candidate -> models/active copy + model_info update + backend restart)
"""
    with open(os.path.join(MODELS_DIR, f"training_report_{version}.md"), "w", encoding="utf-8") as f:
        f.write(report)

    print(f"Version: {version} | Status: {info['status']}")
    print(f"Baseline MAE {baseline['mae']:.2f} | LR MAE {lr_m['mae']:.2f} | RF MAE {rf_m['mae']:.2f}")
    print(f"Winner (test MAE): {best_name}")
    print(f"Sample expected prediction: {sample_pred:.4f}")
    print("Files: models/candidates/, models/model_registry.json, models/training_report_%s.md" % version)

if __name__ == "__main__":
    main()
