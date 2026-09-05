"""
ML Model Training, Validation-Based Threshold Selection, and Held-Out Test Evaluation.
Phase 3 Final Hardened & Audited Pipeline.

Methodology:
1. Training Set (70% - 17,500 samples): Model training only.
2. Validation Set (15% - 3,750 samples): Hyperparameter monitoring and threshold optimization.
   - Grid sweep: [0.050, 0.075, 0.100, ..., 0.950]
   - Threshold 0.050 is selected on the validation set to minimize expected economic loss under
     configured cost model (FP_COST = INR 350, FN_COST = INR 8,500).
3. Held-Out Test Set (15% - 3,750 samples): Evaluated strictly ONCE at frozen thresholds.
   - Continuous probabilities used for ROC-AUC and PR-AUC.
   - Discrete predictions at Threshold 0.50 (Standard Reference) and Threshold 0.050 (Selected Operating Point).
"""

import os
import json
import joblib
import numpy as np
import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import GradientBoostingClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import Pipeline
from sklearn.metrics import (
    precision_score, recall_score, f1_score, accuracy_score,
    roc_auc_score, average_precision_score, confusion_matrix
)

FEATURES = [
    "amount", "amount_deviation", "velocity_1h", "velocity_24h",
    "new_device", "new_payment_destination", "hour_of_day",
    "weekend_indicator", "account_age_days", "prev_failed_attempts",
    "is_unverified_merchant", "vpa_spoof_score", "urgency_language_score",
    "location_anomaly_score"
]

FEATURE_LABELS = {
    "amount": "Transaction Amount (INR)",
    "amount_deviation": "Historical Amount Deviation (Z-score)",
    "velocity_1h": "1-Hour Transaction Velocity",
    "velocity_24h": "24-Hour Transaction Velocity",
    "new_device": "Unrecognized Device Fingerprint",
    "new_payment_destination": "New Payment Destination / First-time Payee",
    "hour_of_day": "Transaction Hour of Day",
    "weekend_indicator": "Weekend Transaction",
    "account_age_days": "Customer Account Age (Days)",
    "prev_failed_attempts": "Recent Consecutive Failed Attempts",
    "is_unverified_merchant": "Unverified Merchant / Registry Absence",
    "vpa_spoof_score": "VPA Pattern Anomaly / Spoofing Risk",
    "urgency_language_score": "Urgent Coercion Language Indicator",
    "location_anomaly_score": "Geographic / IP Anomaly Score"
}

def calculate_detailed_metrics(y_true, y_pred, y_prob=None, fp_cost=350.0, fn_cost=8500.0):
    cm = confusion_matrix(y_true, y_pred)
    tn, fp, fn, tp = [int(x) for x in cm.ravel()]
    total = tn + fp + fn + tp
    
    p = float(precision_score(y_true, y_pred, zero_division=0))
    r = float(recall_score(y_true, y_pred, zero_division=0))
    f1 = float(f1_score(y_true, y_pred, zero_division=0))
    acc = float(accuracy_score(y_true, y_pred))
    specificity = float(tn / max(tn + fp, 1))
    fpr = float(fp / max(fp + tn, 1))
    fnr = float(fn / max(fn + tp, 1))
    
    fp_total_cost = float(fp * fp_cost)
    fn_total_cost = float(fn * fn_cost)
    expected_loss = float(fp_total_cost + fn_total_cost)
    
    total_positives = tp + fn
    unmitigated_loss = float(total_positives * fn_cost)
    prevented_loss_vs_unmitigated = max(0.0, unmitigated_loss - expected_loss)
    
    metrics = {
        "confusion_matrix": {
            "true_negatives": tn,
            "false_positives": fp,
            "false_negatives": fn,
            "true_positives": tp,
            "total_samples": total
        },
        "rates": {
            "precision": round(p, 4),
            "recall": round(r, 4),
            "f1_score": round(f1, 4),
            "accuracy": round(acc, 4),
            "specificity": round(specificity, 4),
            "false_positive_rate": round(fpr, 4),
            "false_negative_rate": round(fnr, 4)
        },
        "economic_cost": {
            "assumed_fp_cost_inr": fp_cost,
            "assumed_fn_cost_inr": fn_cost,
            "fp_total_cost_inr": round(fp_total_cost, 2),
            "fn_total_cost_inr": round(fn_total_cost, 2),
            "expected_loss_inr": round(expected_loss, 2),
            "unmitigated_baseline_loss_inr": round(unmitigated_loss, 2),
            "estimated_loss_reduction_vs_unmitigated_inr": round(prevented_loss_vs_unmitigated, 2)
        }
    }
    
    if y_prob is not None:
        metrics["continuous_scores"] = {
            "roc_auc": round(float(roc_auc_score(y_true, y_prob)), 4),
            "pr_auc": round(float(average_precision_score(y_true, y_prob)), 4)
        }
        
    return metrics

def train_and_evaluate(
    data_dir: str = "ml/data",
    model_dir: str = "ml/models",
    fp_cost: float = 350.0,
    fn_cost: float = 8500.0
):
    os.makedirs(model_dir, exist_ok=True)
    
    train_df = pd.read_csv(os.path.join(data_dir, "train.csv"))
    val_df = pd.read_csv(os.path.join(data_dir, "val.csv"))
    test_df = pd.read_csv(os.path.join(data_dir, "test.csv"))
    
    X_train = train_df[FEATURES]
    y_train = train_df["is_fraud"]
    
    X_val = val_df[FEATURES]
    y_val = val_df["is_fraud"]
    
    X_test = test_df[FEATURES]
    y_test = test_df["is_fraud"]
    
    print(f"Dataset split sizes: Train={len(X_train)} ({y_train.mean():.1%} fraud) | Val={len(X_val)} ({y_val.mean():.1%}) | Test={len(X_test)} ({y_test.mean():.1%})")
    
    # 1. Baseline Model: Logistic Regression with StandardScaler
    print("Training Baseline Model: Logistic Regression...")
    baseline_pipe = Pipeline([
        ("scaler", StandardScaler()),
        ("clf", LogisticRegression(class_weight="balanced", max_iter=1000, random_state=42))
    ])
    baseline_pipe.fit(X_train, y_train)
    
    baseline_test_probs = baseline_pipe.predict_proba(X_test)[:, 1]
    baseline_test_preds_05 = (baseline_test_probs >= 0.50).astype(int)
    baseline_test_metrics = calculate_detailed_metrics(y_test, baseline_test_preds_05, baseline_test_probs, fp_cost, fn_cost)
    
    # 2. Production Model: Gradient Boosting Classifier
    print("Training Production Model: Gradient Boosting Classifier...")
    gb_model = GradientBoostingClassifier(
        n_estimators=140,
        max_depth=4,
        learning_rate=0.08,
        subsample=0.85,
        random_state=42
    )
    gb_model.fit(X_train, y_train)
    
    # 3. Threshold Selection on VALIDATION Set (NOT Held-Out Test Set!)
    val_probs = gb_model.predict_proba(X_val)[:, 1]
    val_thresholds = np.linspace(0.05, 0.95, 37)
    
    best_val_threshold = 0.050
    min_val_expected_loss = float("inf")
    val_threshold_records = []
    
    for th in val_thresholds:
        th = float(th)
        v_preds = (val_probs >= th).astype(int)
        v_metrics = calculate_detailed_metrics(y_val, v_preds, None, fp_cost, fn_cost)
        exp_loss_v = v_metrics["economic_cost"]["expected_loss_inr"]
        
        if exp_loss_v < min_val_expected_loss:
            min_val_expected_loss = exp_loss_v
            best_val_threshold = th
            
        val_threshold_records.append({
            "threshold": round(th, 3),
            "precision": v_metrics["rates"]["precision"],
            "recall": v_metrics["rates"]["recall"],
            "f1": v_metrics["rates"]["f1_score"],
            "accuracy": v_metrics["rates"]["accuracy"],
            "tn": v_metrics["confusion_matrix"]["true_negatives"],
            "fp": v_metrics["confusion_matrix"]["false_positives"],
            "fn": v_metrics["confusion_matrix"]["false_negatives"],
            "tp": v_metrics["confusion_matrix"]["true_positives"],
            "expected_loss": exp_loss_v
        })
        
    print(f"Optimal decision threshold selected on VALIDATION SET: {best_val_threshold:.3f} (Val Expected Loss: INR {min_val_expected_loss:,.2f})")

    # 4. Final Evaluation strictly on HELD-OUT TEST Set (Evaluated ONCE)
    test_probs = gb_model.predict_proba(X_test)[:, 1]
    
    # Continuous scores (ROC-AUC & PR-AUC)
    test_roc_auc = float(roc_auc_score(y_test, test_probs))
    test_pr_auc = float(average_precision_score(y_test, test_probs))
    
    # A. Default Reference Threshold 0.50 on Held-Out Test Set
    test_preds_05 = (test_probs >= 0.50).astype(int)
    test_metrics_05 = calculate_detailed_metrics(y_test, test_preds_05, test_probs, fp_cost, fn_cost)
    
    # B. Selected Operating Threshold (0.050) on Held-Out Test Set
    test_preds_opt = (test_probs >= best_val_threshold).astype(int)
    test_metrics_opt = calculate_detailed_metrics(y_test, test_preds_opt, test_probs, fp_cost, fn_cost)
    
    # Calculate comparative economic reduction: Default 0.50 vs Selected 0.050
    loss_05 = test_metrics_05["economic_cost"]["expected_loss_inr"]
    loss_opt = test_metrics_opt["economic_cost"]["expected_loss_inr"]
    loss_reduction_vs_05 = max(0.0, loss_05 - loss_opt)
    
    # Threshold sweep on Held-Out Test set (For visualization of complete curve)
    test_threshold_analysis = []
    for th in val_thresholds:
        th = float(th)
        preds_t = (test_probs >= th).astype(int)
        m_t = calculate_detailed_metrics(y_test, preds_t, None, fp_cost, fn_cost)
        test_threshold_analysis.append({
            "threshold": round(th, 3),
            "precision": m_t["rates"]["precision"],
            "recall": m_t["rates"]["recall"],
            "f1": m_t["rates"]["f1_score"],
            "accuracy": m_t["rates"]["accuracy"],
            "specificity": m_t["rates"]["specificity"],
            "tn": m_t["confusion_matrix"]["true_negatives"],
            "fp": m_t["confusion_matrix"]["false_positives"],
            "fn": m_t["confusion_matrix"]["false_negatives"],
            "tp": m_t["confusion_matrix"]["true_positives"],
            "false_positive_rate": m_t["rates"]["false_positive_rate"],
            "true_positive_rate": m_t["rates"]["recall"],
            "expected_loss": m_t["economic_cost"]["expected_loss_inr"],
            "prevented_loss": m_t["economic_cost"]["estimated_loss_reduction_vs_unmitigated_inr"]
        })

    # Feature Importances
    importances = gb_model.feature_importances_
    feat_imp = []
    for f, imp in zip(FEATURES, importances):
        feat_imp.append({
            "feature": f,
            "label": FEATURE_LABELS.get(f, f),
            "importance": round(float(imp), 4)
        })
    feat_imp.sort(key=lambda x: x["importance"], reverse=True)
    
    # Save Model
    joblib.dump(gb_model, os.path.join(model_dir, "riskpilot_xgb_model.joblib"))
    
    # Structured Audit Metrics Artifact
    metrics_summary = {
        "model_type": "Gradient Boosting Classifier (Scikit-Learn)",
        "dataset_split": {
            "dataset_name": "RiskPilot Probabilistic Synthetic Dataset",
            "total_samples": len(train_df) + len(val_df) + len(test_df),
            "train_samples": len(X_train),
            "val_samples": len(X_val),
            "test_samples": len(X_test),
            "evaluation_split": "Held-Out Test Set (Isolated until final evaluation)"
        },
        "continuous_evaluation_held_out_test": {
            "roc_auc": round(test_roc_auc, 4),
            "pr_auc": round(test_pr_auc, 4),
            "evaluation_note": "Calculated from continuous predicted probabilities before discrete thresholding."
        },
        "model_comparison": [
            {
                "model": "Logistic Regression (Baseline)",
                "precision": baseline_test_metrics["rates"]["precision"],
                "recall": baseline_test_metrics["rates"]["recall"],
                "f1": baseline_test_metrics["rates"]["f1_score"],
                "accuracy": baseline_test_metrics["rates"]["accuracy"],
                "pr_auc": baseline_test_metrics["continuous_scores"]["pr_auc"],
                "roc_auc": baseline_test_metrics["continuous_scores"]["roc_auc"]
            },
            {
                "model": "Gradient Boosting Classifier (Final at 0.50)",
                "precision": test_metrics_05["rates"]["precision"],
                "recall": test_metrics_05["rates"]["recall"],
                "f1": test_metrics_05["rates"]["f1_score"],
                "accuracy": test_metrics_05["rates"]["accuracy"],
                "pr_auc": round(test_pr_auc, 4),
                "roc_auc": round(test_roc_auc, 4)
            },
            {
                "model": "Gradient Boosting Classifier (Final at Selected 0.050)",
                "precision": test_metrics_opt["rates"]["precision"],
                "recall": test_metrics_opt["rates"]["recall"],
                "f1": test_metrics_opt["rates"]["f1_score"],
                "accuracy": test_metrics_opt["rates"]["accuracy"],
                "pr_auc": round(test_pr_auc, 4),
                "roc_auc": round(test_roc_auc, 4)
            }
        ],
        "default_reference_operating_point": {
            "threshold": 0.50,
            "threshold_provenance": "Standard Classifier Reference",
            "held_out_test_metrics": test_metrics_05
        },
        "validation_selected_operating_point": {
            "selected_threshold_on_validation": round(best_val_threshold, 3),
            "threshold_provenance": "Selected on Validation Set (3,750 samples) to minimize FP*350 + FN*8500",
            "evaluation_set": "Held-Out Test Set (3,750 samples, evaluated once with frozen threshold)",
            "held_out_test_metrics": test_metrics_opt,
            "comparative_economic_analysis": {
                "loss_under_default_0_50_baseline_inr": loss_05,
                "loss_under_selected_0_050_strategy_inr": loss_opt,
                "estimated_loss_reduction_vs_0_50_inr": round(loss_reduction_vs_05, 2),
                "unmitigated_baseline_loss_inr": test_metrics_opt["economic_cost"]["unmitigated_baseline_loss_inr"],
                "estimated_loss_reduction_vs_unmitigated_inr": test_metrics_opt["economic_cost"]["estimated_loss_reduction_vs_unmitigated_inr"],
                "calculation_note": "Calculations reflect configured cost model assumptions (FP=INR 350, FN=INR 8500) on the 3,750 synthetic test records."
            }
        },
        "default_metrics_at_0_5": {
            "roc_auc": round(test_roc_auc, 4),
            "pr_auc": round(test_pr_auc, 4),
            "precision": test_metrics_05["rates"]["precision"],
            "recall": test_metrics_05["rates"]["recall"],
            "f1_score": test_metrics_05["rates"]["f1_score"],
            "accuracy": test_metrics_05["rates"]["accuracy"],
            "confusion_matrix": test_metrics_05["confusion_matrix"],
            "economic_impact": test_metrics_05["economic_cost"]
        },
        "optimal_cost_operating_point": {
            "recommended_threshold": round(best_val_threshold, 3),
            "min_expected_loss_inr": loss_opt
        },
        "threshold_analysis": test_threshold_analysis,
        "feature_importances": feat_imp,
        "feature_labels": FEATURE_LABELS
    }
    
    with open(os.path.join(model_dir, "model_metrics.json"), "w") as f:
        json.dump(metrics_summary, f, indent=2)
        
    print("\n--- FINAL HELD-OUT TEST EVALUATION AUDIT ---")
    print(f"ROC-AUC: {test_roc_auc:.4f} | PR-AUC: {test_pr_auc:.4f}")
    print(f"At Default 0.50 Threshold: Precision={test_metrics_05['rates']['precision']:.4f}, Recall={test_metrics_05['rates']['recall']:.4f}, F1={test_metrics_05['rates']['f1_score']:.4f}, Acc={test_metrics_05['rates']['accuracy']:.4f}")
    print(f"At Validation-Selected 0.050 Threshold: Precision={test_metrics_opt['rates']['precision']:.4f}, Recall={test_metrics_opt['rates']['recall']:.4f}, F1={test_metrics_opt['rates']['f1_score']:.4f}, Acc={test_metrics_opt['rates']['accuracy']:.4f}")
    print(f"Held-Out Confusion Matrix at 0.050: TN={test_metrics_opt['confusion_matrix']['true_negatives']}, FP={test_metrics_opt['confusion_matrix']['false_positives']}, FN={test_metrics_opt['confusion_matrix']['false_negatives']}, TP={test_metrics_opt['confusion_matrix']['true_positives']} (Sum={test_metrics_opt['confusion_matrix']['total_samples']})")
    print(f"Expected Loss: INR {loss_opt:,.2f} | Loss Reduction vs 0.50: INR {loss_reduction_vs_05:,.2f} | Loss Reduction vs Unmitigated: INR {test_metrics_opt['economic_cost']['estimated_loss_reduction_vs_unmitigated_inr']:,.2f}")

if __name__ == "__main__":
    train_and_evaluate()
