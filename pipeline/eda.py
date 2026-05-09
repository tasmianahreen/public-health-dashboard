"""
Exploratory Data Analysis
=========================
Run after pipeline.py to explore the processed data.

    python pipeline/eda.py
"""

import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns
from pathlib import Path

PROC_DIR = Path("data/processed")
FIG_DIR  = Path("data/figures")
FIG_DIR.mkdir(exist_ok=True)

sns.set_theme(style="whitegrid", palette="Blues_d")

def load():
    age_df  = pd.read_csv(PROC_DIR / "health_by_age_province.csv")
    prov_df = pd.read_csv(PROC_DIR / "health_by_province.csv")
    return age_df, prov_df

def plot_province_bars(prov_df):
    """Horizontal bar chart: diabetes rate by province (latest year)."""
    latest = prov_df[prov_df["year"] == prov_df["year"].max()].sort_values("diabetes_pct")
    fig, ax = plt.subplots(figsize=(8, 5))
    ax.barh(latest["province"], latest["diabetes_pct"], color="#185FA5")
    ax.set_xlabel("Diabetes prevalence (%)")
    ax.set_title("Diabetes rate by province")
    fig.tight_layout()
    fig.savefig(FIG_DIR / "diabetes_by_province.png", dpi=150)
    print("  Saved: diabetes_by_province.png")

def plot_income_scatter(prov_df):
    """Scatter: median income vs diabetes rate."""
    latest = prov_df[prov_df["year"] == prov_df["year"].max()]
    fig, ax = plt.subplots(figsize=(7, 5))
    ax.scatter(latest["median_income"], latest["diabetes_pct"],
               s=80, color="#185FA5", alpha=0.8)
    for _, row in latest.iterrows():
        ax.annotate(row["province"],
                    (row["median_income"], row["diabetes_pct"]),
                    textcoords="offset points", xytext=(6, 2), fontsize=9)
    # Regression line
    m, b = np.polyfit(latest["median_income"], latest["diabetes_pct"], 1)
    x = np.linspace(latest["median_income"].min(), latest["median_income"].max(), 100)
    ax.plot(x, m * x + b, "--", color="#378ADD", alpha=0.6, linewidth=1.2)
    r = latest["diabetes_pct"].corr(latest["median_income"])
    ax.set_xlabel("Median household income ($)")
    ax.set_ylabel("Diabetes prevalence (%)")
    ax.set_title(f"Income vs diabetes rate (r = {r:.2f})")
    fig.tight_layout()
    fig.savefig(FIG_DIR / "income_vs_diabetes.png", dpi=150)
    print("  Saved: income_vs_diabetes.png")

def plot_age_breakdown(age_df):
    """Bar chart: diabetes rate by age group (national average)."""
    nat = age_df.groupby("age_group")["diabetes_pct"].mean().reset_index()
    order = ["18-34", "35-49", "50-64", "65+"]
    nat["age_group"] = pd.Categorical(nat["age_group"], categories=order, ordered=True)
    nat = nat.sort_values("age_group")
    fig, ax = plt.subplots(figsize=(6, 4))
    ax.bar(nat["age_group"], nat["diabetes_pct"],
           color=["#B5D4F4", "#378ADD", "#185FA5", "#0C447C"])
    ax.set_ylabel("Diabetes prevalence (%)")
    ax.set_title("Diabetes rate by age group")
    fig.tight_layout()
    fig.savefig(FIG_DIR / "diabetes_by_age.png", dpi=150)
    print("  Saved: diabetes_by_age.png")

def plot_trend(prov_df):
    """Line chart: national avg diabetes rate over time."""
    trend = prov_df.groupby("year")["diabetes_pct"].mean().reset_index()
    fig, ax = plt.subplots(figsize=(6, 4))
    ax.plot(trend["year"], trend["diabetes_pct"],
            marker="o", color="#185FA5", linewidth=2)
    ax.set_xlabel("Year")
    ax.set_ylabel("Avg diabetes rate (%)")
    ax.set_title("National diabetes trend")
    ax.set_xticks(trend["year"])
    fig.tight_layout()
    fig.savefig(FIG_DIR / "diabetes_trend.png", dpi=150)
    print("  Saved: diabetes_trend.png")

def correlation_table(prov_df):
    """Print correlation matrix for latest year."""
    latest = prov_df[prov_df["year"] == prov_df["year"].max()]
    cols = ["diabetes_pct", "hypertension_pct", "obesity_pct", "median_income"]
    print("\nCorrelation matrix (latest year):")
    print(latest[cols].corr().round(3).to_string())

if __name__ == "__main__":
    print("\n=== EDA ===\n")
    age_df, prov_df = load()
    print("Generating charts...")
    plot_province_bars(prov_df)
    plot_income_scatter(prov_df)
    plot_age_breakdown(age_df)
    plot_trend(prov_df)
    correlation_table(prov_df)
    print(f"\nAll figures saved to {FIG_DIR}/\n")
