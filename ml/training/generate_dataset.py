"""
Dataset Generation Script for RiskPilot ML Risk Engine (Phase 2 Hardened).
Generates a realistic, probabilistic Indian payment risk dataset with:
- Natural distribution overlap between legitimate and anomalous/fraudulent payments
- Latent risk log-odds formulation with stochastic noise (unobserved consumer context)
- Non-deterministic labels (some high-friction payments are legitimate; some fraud attempts mimic normal patterns)
- Controlled demonstration merchant identifiers (clearly synthetic demo records)
- Strict split: Train (70%), Validation (15%), Held-Out Test (15%)
"""

import os
import json
import numpy as np
import pandas as pd

# Controlled demonstration merchants (Clearly synthetic demo VPAs)
DEMO_MERCHANTS = [
    {"name": "Bajaj Finserv", "category": "lending", "demo_vpa": "bajajfinserv-demo@riskpilot", "in_demo_registry": 1},
    {"name": "Swiggy", "category": "food", "demo_vpa": "swiggy-demo@riskpilot", "in_demo_registry": 1},
    {"name": "Zomato", "category": "food", "demo_vpa": "zomato-demo@riskpilot", "in_demo_registry": 1},
    {"name": "Amazon India", "category": "ecommerce", "demo_vpa": "amazonpay-demo@riskpilot", "in_demo_registry": 1},
    {"name": "Flipkart", "category": "ecommerce", "demo_vpa": "flipkart-demo@riskpilot", "in_demo_registry": 1},
    {"name": "Tata Power", "category": "utilities", "demo_vpa": "tatapower-demo@riskpilot", "in_demo_registry": 1},
    {"name": "Airtel Payments", "category": "telecom", "demo_vpa": "airtel-demo@riskpilot", "in_demo_registry": 1},
    {"name": "HDFC CrediCard EMI", "category": "banking", "demo_vpa": "hdfcemi-demo@riskpilot", "in_demo_registry": 1},
    {"name": "Unregistered P2P Payee", "category": "p2p_unknown", "demo_vpa": "user8829@demo-psp", "in_demo_registry": 0},
    {"name": "Impersonated NBFC Recovery", "category": "scam_impersonation", "demo_vpa": "bajaj.recovery.desk99@demo-psp", "in_demo_registry": 0},
    {"name": "Urgent Utility Alert Desk", "category": "scam_utility", "demo_vpa": "power.disconnect.urgent@demo-psp", "in_demo_registry": 0},
    {"name": "Jackpot Reward Desk", "category": "scam_lottery", "demo_vpa": "rewardpoints.claim9@demo-psp", "in_demo_registry": 0},
]

def generate_probabilistic_dataset(n_samples: int = 25000, random_state: int = 42) -> pd.DataFrame:
    np.random.seed(random_state)
    
    # 1. Customer cohorts (different baseline spending & velocity profiles)
    cohort_types = ["student", "salaried_standard", "high_net_worth", "small_merchant"]
    cohort_probs = [0.25, 0.50, 0.15, 0.10]
    
    # Generate customer profiles
    n_customers = 3000
    customer_ids = [f"CUST_{i:05d}" for i in range(1, n_customers + 1)]
    
    cust_profiles = {}
    for c_id in customer_ids:
        cohort = np.random.choice(cohort_types, p=cohort_probs)
        if cohort == "student":
            base_amt = np.random.uniform(250, 1200)
            std_amt = base_amt * 0.6
            base_vel = 1.2
            age = np.random.randint(15, 600)
        elif cohort == "salaried_standard":
            base_amt = np.random.uniform(1500, 6500)
            std_amt = base_amt * 0.7
            base_vel = 2.5
            age = np.random.randint(90, 1800)
        elif cohort == "high_net_worth":
            base_amt = np.random.uniform(8000, 35000)
            std_amt = base_amt * 0.9
            base_vel = 4.0
            age = np.random.randint(180, 2500)
        else: # small_merchant
            base_amt = np.random.uniform(3000, 15000)
            std_amt = base_amt * 1.2
            base_vel = 8.0
            age = np.random.randint(120, 2000)
            
        cust_profiles[c_id] = {
            "cohort": cohort,
            "avg_amount": base_amt,
            "std_amount": max(std_amt, 100.0),
            "base_vel_24h": base_vel,
            "account_age_days": age
        }

    records = []
    
    # Hour distribution (diurnal payment activity)
    hour_probs = np.array([
        0.008, 0.004, 0.003, 0.003, 0.004, 0.008, 0.02, 0.04, 0.06, 0.08,
        0.08, 0.08, 0.08, 0.08, 0.07, 0.06, 0.06, 0.07, 0.08, 0.08,
        0.06, 0.04, 0.02, 0.012
    ], dtype=float)
    hour_probs = hour_probs / hour_probs.sum()

    for i in range(n_samples):
        c_id = np.random.choice(customer_ids)
        prof = cust_profiles[c_id]
        
        # Select merchant / payee
        # 80% transactions target registered merchants; 20% target unregistered/P2P/scam entities
        is_reg_target = np.random.choice([1, 0], p=[0.82, 0.18])
        if is_reg_target:
            merch = np.random.choice(DEMO_MERCHANTS[:8])
            is_unverified = 0
            # Low probability of spoofing score for legitimate merchant
            vpa_spoof = float(np.clip(np.random.beta(0.5, 8.0), 0.0, 0.95))
            urgency_score = float(np.clip(np.random.beta(0.5, 7.0), 0.0, 0.95))
        else:
            merch = np.random.choice(DEMO_MERCHANTS[8:])
            is_unverified = 1
            if merch["category"].startswith("scam"):
                vpa_spoof = float(np.clip(np.random.beta(4.0, 1.5), 0.1, 0.98))
                urgency_score = float(np.clip(np.random.beta(4.5, 1.2), 0.1, 0.99))
            else:
                vpa_spoof = float(np.clip(np.random.beta(1.0, 4.0), 0.0, 0.85))
                urgency_score = float(np.clip(np.random.beta(0.8, 4.0), 0.0, 0.85))
        
        # Transaction Amount (log-normal with occasional legitimate spikes)
        legit_spike = np.random.rand() < 0.06
        if legit_spike:
            amount = float(prof["avg_amount"] * np.random.uniform(2.5, 6.0))
        else:
            amount = max(30.0, float(np.random.lognormal(mean=np.log(prof["avg_amount"]), sigma=0.65)))
            
        amount_dev = (amount - prof["avg_amount"]) / prof["std_amount"]
        amount_dev = float(np.clip(amount_dev, -3.0, 12.0))
        
        # Velocity
        velocity_1h = int(np.random.poisson(lam=0.4))
        velocity_24h = int(velocity_1h + np.random.poisson(lam=prof["base_vel_24h"]))
        
        # Devices and destinations
        new_dev = int(np.random.choice([0, 1], p=[0.88, 0.12]))
        new_dest = int(np.random.choice([0, 1], p=[0.75, 0.25]))
        hour = int(np.random.choice(list(range(24)), p=hour_probs))
        weekend = int(np.random.choice([0, 1], p=[0.71, 0.29]))
        failed_attempts = int(np.random.choice([0, 1, 2, 3], p=[0.88, 0.08, 0.03, 0.01]))
        loc_anomaly = float(np.clip(np.random.beta(0.8, 3.5), 0.0, 1.0))
        
        # -------------------------------------------------------------
        # Probabilistic Latent Risk Model (with unobserved noise epsilon)
        # -------------------------------------------------------------
        # Log-odds weights (Beta coefficients)
        beta_0 = -4.20 # Base fraud rate intercept (~8-12%)
        
        z = (
            beta_0
            + 0.85 * is_unverified
            + 1.75 * vpa_spoof
            + 1.40 * urgency_score
            + 0.35 * max(0.0, amount_dev - 0.5)
            + 0.28 * min(velocity_1h, 8)
            + 0.15 * min(velocity_24h, 15)
            + 0.65 * new_dev
            + 0.55 * new_dest
            + 0.45 * failed_attempts
            + 0.70 * loc_anomaly
            + (0.60 if (hour in [23, 0, 1, 2, 3, 4]) else -0.10)
            - 0.0003 * min(prof["account_age_days"], 1500)
            # Stochastic unobserved context noise epsilon ~ N(0, 1.3^2)
            + np.random.normal(0.0, 1.35)
        )
        
        # True latent probability
        p_fraud = 1.0 / (1.0 + np.exp(-z))
        
        # Sample binary outcome from Bernoulli(p_fraud)
        is_fraud = int(np.random.binomial(1, p_fraud))
        
        records.append({
            "transaction_id": f"TXN_{100000 + i}",
            "customer_id": c_id,
            "merchant_name": merch["name"],
            "merchant_category": merch["category"],
            "amount": round(amount, 2),
            "amount_deviation": round(amount_dev, 4),
            "velocity_1h": int(velocity_1h),
            "velocity_24h": int(velocity_24h),
            "new_device": int(new_dev),
            "new_payment_destination": int(new_dest),
            "hour_of_day": int(hour),
            "weekend_indicator": int(weekend),
            "account_age_days": int(prof["account_age_days"]),
            "prev_failed_attempts": int(failed_attempts),
            "is_unverified_merchant": int(is_unverified),
            "vpa_spoof_score": round(vpa_spoof, 4),
            "urgency_language_score": round(urgency_score, 4),
            "location_anomaly_score": round(loc_anomaly, 4),
            "is_fraud": int(is_fraud),
        })

    df = pd.DataFrame(records)
    return df

def create_splits_and_save(base_dir: str = "ml/data"):
    os.makedirs(base_dir, exist_ok=True)
    df = generate_probabilistic_dataset(n_samples=25000, random_state=42)
    
    # Shuffle
    df = df.sample(frac=1.0, random_state=42).reset_index(drop=True)
    
    # Strict Splits: 70% Train, 15% Validation, 15% Held-Out Test
    n = len(df)
    n_train = int(n * 0.70)
    n_val = int(n * 0.15)
    
    train_df = df.iloc[:n_train]
    val_df = df.iloc[n_train:n_train + n_val]
    test_df = df.iloc[n_train + n_val:]
    
    train_df.to_csv(os.path.join(base_dir, "train.csv"), index=False)
    val_df.to_csv(os.path.join(base_dir, "val.csv"), index=False)
    test_df.to_csv(os.path.join(base_dir, "test.csv"), index=False)
    df.to_csv(os.path.join(base_dir, "full_dataset.csv"), index=False)
    
    summary = {
        "dataset_name": "RiskPilot Probabilistic Payment Risk Dataset (Synthetic Demo)",
        "total_samples": len(df),
        "train_samples": len(train_df),
        "val_samples": len(val_df),
        "test_samples": len(test_df),
        "train_fraud_rate": round(float(train_df["is_fraud"].mean()), 4),
        "val_fraud_rate": round(float(val_df["is_fraud"].mean()), 4),
        "test_fraud_rate": round(float(test_df["is_fraud"].mean()), 4),
        "features": [
            "amount", "amount_deviation", "velocity_1h", "velocity_24h",
            "new_device", "new_payment_destination", "hour_of_day",
            "weekend_indicator", "account_age_days", "prev_failed_attempts",
            "is_unverified_merchant", "vpa_spoof_score", "urgency_language_score",
            "location_anomaly_score"
        ],
        "methodology": "Probabilistic latent risk utility model with unobserved context noise and distribution overlap."
    }
    
    with open(os.path.join(base_dir, "dataset_summary.json"), "w") as f:
        json.dump(summary, f, indent=2)
        
    print(f"Generated realistic probabilistic dataset: {summary}")

if __name__ == "__main__":
    create_splits_and_save()
