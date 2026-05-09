"""
Canadian Public Health Dashboard - Data Pipeline
=================================================
Fetches, cleans, and aggregates Statistics Canada CCHS data.

Data source: Statistics Canada - Canadian Community Health Survey (CCHS)
Table 13-10-0096-01
Docs: https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1310009601

Run:
    pip install -r requirements.txt
    python pipeline/pipeline.py
"""

import requests
import pandas as pd
import numpy as np
import json
from pathlib import Path

RAW_DIR  = Path("data/raw")
PROC_DIR = Path("data/processed")
RAW_DIR.mkdir(parents=True, exist_ok=True)
PROC_DIR.mkdir(parents=True, exist_ok=True)

STATCAN_TABLES = {
    "health_characteristics": "13100096",
    "income_by_province":     "11100239",
}

PROVINCES = ["NL", "PE", "NS", "NB", "QC", "ON", "MB", "SK", "AB", "BC"]

PROVINCE_FULL = {
    "NL": "Newfoundland and Labrador",
    "PE": "Prince Edward Island",
    "NS": "Nova Scotia",
    "NB": "New Brunswick",
    "QC": "Quebec",
    "ON": "Ontario",
    "MB": "Manitoba",
    "SK": "Saskatchewan",
    "AB": "Alberta",
    "BC": "British Columbia",
}

# ---------------------------------------------------------------------------
# 1. FETCH
# ---------------------------------------------------------------------------

def fetch_statcan_table(pid, table_name):
    url = f"https://www150.statcan.gc.ca/t1/tbl1/en/dtbl!downloadTbl/csvDownload/{pid}01-eng.zip"
    raw_path = RAW_DIR / f"{table_name}.zip"
    print(f"  Fetching {table_name} from StatCan...")
    try:
        r = requests.get(url, timeout=30)
        r.raise_for_status()
        raw_path.write_bytes(r.content)
        df = pd.read_csv(raw_path, compression="zip")
        print(f"    Downloaded {len(df):,} rows")
        return df
    except Exception as e:
        print(f"    Could not fetch live data ({e}). Using synthetic data.")
        return None

# ---------------------------------------------------------------------------
# 2. SYNTHETIC DATA (fallback for dev / demo)
# ---------------------------------------------------------------------------

def make_synthetic_health_data():
    np.random.seed(42)
    rows = []
    years = [2018, 2020, 2022]

    baselines = {
        "NL": {"diabetes": 11.2, "hypertension": 26.1, "obesity": 33.2, "income": 58000},
        "PE": {"diabetes": 10.5, "hypertension": 25.0, "obesity": 31.0, "income": 61000},
        "NS": {"diabetes": 10.1, "hypertension": 24.8, "obesity": 30.5, "income": 63000},
        "NB": {"diabetes":  9.8, "hypertension": 24.2, "obesity": 30.0, "income": 62000},
        "QC": {"diabetes":  7.5, "hypertension": 21.0, "obesity": 25.0, "income": 72000},
        "ON": {"diabetes":  8.8, "hypertension": 22.3, "obesity": 26.5, "income": 85000},
        "MB": {"diabetes":  8.4, "hypertension": 21.8, "obesity": 28.1, "income": 74000},
        "SK": {"diabetes":  8.0, "hypertension": 21.5, "obesity": 27.5, "income": 77000},
        "AB": {"diabetes":  6.2, "hypertension": 18.9, "obesity": 25.8, "income": 99000},
        "BC": {"diabetes":  6.6, "hypertension": 19.4, "obesity": 22.3, "income": 92000},
    }

    age_multipliers = {
        "diabetes":     {"18-34": 0.14, "35-49": 0.65, "50-64": 1.58, "65+": 2.73},
        "hypertension": {"18-34": 0.20, "35-49": 0.70, "50-64": 1.45, "65+": 2.50},
        "obesity":      {"18-34": 0.80, "35-49": 1.10, "50-64": 1.15, "65+": 0.95},
    }

    for prov in PROVINCES:
        base = baselines[prov]
        for year in years:
            drift = (year - 2018) * 0.15
            for age in ["18-34", "35-49", "50-64", "65+"]:
                rows.append({
                    "province":         prov,
                    "province_name":    PROVINCE_FULL[prov],
                    "year":             year,
                    "age_group":        age,
                    "diabetes_pct":     round(base["diabetes"]     * age_multipliers["diabetes"][age]     + drift + np.random.normal(0, 0.2), 2),
                    "hypertension_pct": round(base["hypertension"] * age_multipliers["hypertension"][age] + drift + np.random.normal(0, 0.3), 2),
                    "obesity_pct":      round(base["obesity"]      * age_multipliers["obesity"][age]      +         np.random.normal(0, 0.4), 2),
                    "median_income":    int(base["income"] * (1 + (year - 2018) * 0.025) + np.random.normal(0, 1500)),
                    "sample_size":      np.random.randint(800, 3500),
                })

    return pd.DataFrame(rows)

# ---------------------------------------------------------------------------
# 3. CLEAN
# ---------------------------------------------------------------------------

def clean(df):
    key_cols = ["province", "year", "age_group",
                "diabetes_pct", "hypertension_pct", "obesity_pct", "median_income"]
    df = df.dropna(subset=key_cols).copy()
    for col in ["diabetes_pct", "hypertension_pct", "obesity_pct"]:
        df[col] = df[col].clip(0, 100)
    df["year"] = df["year"].astype(int)
    df["median_income"] = df["median_income"].astype(int)
    return df

# ---------------------------------------------------------------------------
# 4. AGGREGATE
# ---------------------------------------------------------------------------

def aggregate_province(df):
    return (
        df.groupby(["province", "province_name", "year"])
        .agg(
            diabetes_pct=("diabetes_pct", "mean"),
            hypertension_pct=("hypertension_pct", "mean"),
            obesity_pct=("obesity_pct", "mean"),
            median_income=("median_income", "mean"),
            total_sample=("sample_size", "sum"),
        )
        .round(2)
        .reset_index()
    )

# ---------------------------------------------------------------------------
# 5. ANALYZE
# ---------------------------------------------------------------------------

def analyze(province_df):
    latest = province_df[province_df["year"] == province_df["year"].max()]
    return {
        "correlations": {
            "diabetes_vs_income":     round(latest["diabetes_pct"].corr(latest["median_income"]), 3),
            "hypertension_vs_income": round(latest["hypertension_pct"].corr(latest["median_income"]), 3),
        },
        "national_averages": latest[["diabetes_pct", "hypertension_pct", "obesity_pct", "median_income"]].mean().round(2).to_dict(),
        "highest_diabetes_province": latest.loc[latest["diabetes_pct"].idxmax(), "province"],
        "lowest_diabetes_province":  latest.loc[latest["diabetes_pct"].idxmin(), "province"],
        "data_year": int(latest["year"].max()),
    }

# ---------------------------------------------------------------------------
# 6. EXPORT
# ---------------------------------------------------------------------------

def export(raw_df, province_df, summary):
    raw_df.to_csv(PROC_DIR / "health_by_age_province.csv", index=False)
    province_df.to_csv(PROC_DIR / "health_by_province.csv", index=False)

    latest = province_df[province_df["year"] == province_df["year"].max()]
    payload = {
        "summary":  summary,
        "provinces": latest.to_dict(orient="records"),
        "trend":     province_df.to_dict(orient="records"),
    }
    with open(PROC_DIR / "dashboard_data.json", "w") as f:
        json.dump(payload, f, indent=2)

    print(f"\n  Saved to {PROC_DIR}/")
    print(f"    health_by_age_province.csv  ({len(raw_df):,} rows)")
    print(f"    health_by_province.csv      ({len(province_df):,} rows)")
    print(f"    dashboard_data.json         (ready for React)")

# ---------------------------------------------------------------------------
# 7. MAIN
# ---------------------------------------------------------------------------

def run():
    print("\n=== Canadian Public Health Pipeline ===\n")

    print("[1/5] Fetching data...")
    df = fetch_statcan_table(STATCAN_TABLES["health_characteristics"], "cchs_raw")
    if df is None:
        df = make_synthetic_health_data()

    print("[2/5] Cleaning...")
    df = clean(df)
    print(f"      {len(df):,} clean rows\n")

    print("[3/5] Aggregating by province...")
    province_df = aggregate_province(df)
    print(f"      {len(province_df):,} province-year rows\n")

    print("[4/5] Analyzing...")
    summary = analyze(province_df)
    print(f"      Diabetes vs income:     r = {summary['correlations']['diabetes_vs_income']}")
    print(f"      Hypertension vs income: r = {summary['correlations']['hypertension_vs_income']}")
    print(f"      Highest diabetes: {summary['highest_diabetes_province']}")
    print(f"      Lowest diabetes:  {summary['lowest_diabetes_province']}\n")

    print("[5/5] Exporting...")
    export(df, province_df, summary)

    print("\n=== Done. ===\n")

if __name__ == "__main__":
    run()
