import os
import json
import math
import pandas as pd
import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.models.database import Base, engine, SessionLocal
from app.services.seed_service import seed_initial_data

@pytest.fixture(scope="session", autouse=True)
def setup_database():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_initial_data(db)
    finally:
        db.close()
    yield

@pytest.fixture
def client():
    with TestClient(app) as c:
        yield c

# 1. System Health
def test_root(client):
    res = client.get("/")
    assert res.status_code == 200
    data = res.json()
    assert data["service"] == "RiskPilot API"
    assert data["status"] == "online"

# 2. Dataset Split & Zero Data Leakage Verification
def test_dataset_split_integrity():
    train_path = "ml/data/train.csv"
    val_path = "ml/data/val.csv"
    test_path = "ml/data/test.csv"
    
    assert os.path.exists(train_path), "Train split missing"
    assert os.path.exists(val_path), "Val split missing"
    assert os.path.exists(test_path), "Test split missing"
    
    train_df = pd.read_csv(train_path)
    val_df = pd.read_csv(val_path)
    test_df = pd.read_csv(test_path)
    
    # Check disjoint sets
    train_ids = set(train_df["transaction_id"])
    val_ids = set(val_df["transaction_id"])
    test_ids = set(test_df["transaction_id"])
    
    assert len(train_ids.intersection(val_ids)) == 0, "Data leakage between Train and Validation"
    assert len(train_ids.intersection(test_ids)) == 0, "Data leakage between Train and Test"
    assert len(val_ids.intersection(test_ids)) == 0, "Data leakage between Validation and Test"
    
    # Check 70 / 15 / 15 proportions
    total = len(train_df) + len(val_df) + len(test_df)
    assert len(train_df) == int(total * 0.70)
    assert len(val_df) == int(total * 0.15)
    assert len(test_df) == int(total * 0.15)
    assert total == 25000

# 3. Mathematical Verification of Confusion Matrix & Performance Formulas
def test_mathematical_confusion_matrix_and_metrics_verification(client):
    res = client.get("/api/v1/metrics")
    assert res.status_code == 200
    data = res.json()
    
    # Read held-out operating point at 0.050
    assert "validation_selected_operating_point" in data
    op = data["validation_selected_operating_point"]
    assert op["selected_threshold_on_validation"] == 0.050
    assert "Validation Set" in op["threshold_provenance"]
    
    cm = op["held_out_test_metrics"]["confusion_matrix"]
    tn, fp, fn, tp = cm["true_negatives"], cm["false_positives"], cm["false_negatives"], cm["true_positives"]
    total = cm["total_samples"]
    
    # 1. Total samples sum identity
    assert tn + fp + fn + tp == total
    assert total == 3750
    
    rates = op["held_out_test_metrics"]["rates"]
    
    # 2. Precision formula: TP / (TP + FP)
    expected_prec = tp / (tp + fp)
    assert math.isclose(rates["precision"], expected_prec, abs_tol=1e-4)
    
    # 3. Recall formula: TP / (TP + FN)
    expected_rec = tp / (tp + fn)
    assert math.isclose(rates["recall"], expected_rec, abs_tol=1e-4)
    
    # 4. F1 formula: 2 * (P * R) / (P + R)
    expected_f1 = 2 * (expected_prec * expected_rec) / (expected_prec + expected_rec)
    assert math.isclose(rates["f1_score"], expected_f1, abs_tol=1e-4)
    
    # 5. Accuracy formula: (TP + TN) / Total
    expected_acc = (tp + tn) / total
    assert math.isclose(rates["accuracy"], expected_acc, abs_tol=1e-4)
    
    # 6. Specificity formula: TN / (TN + FP)
    expected_spec = tn / (tn + fp)
    assert math.isclose(rates["specificity"], expected_spec, abs_tol=1e-4)
    
    # 7. False Positive Rate (FPR): FP / (FP + TN)
    expected_fpr = fp / (fp + tn)
    assert math.isclose(rates["false_positive_rate"], expected_fpr, abs_tol=1e-4)
    
    # 8. False Negative Rate (FNR): FN / (FN + TP)
    expected_fnr = fn / (fn + tp)
    assert math.isclose(rates["false_negative_rate"], expected_fnr, abs_tol=1e-4)
    
    # 9. Cost formula verification
    econ = op["held_out_test_metrics"]["economic_cost"]
    fp_cost = econ["assumed_fp_cost_inr"]
    fn_cost = econ["assumed_fn_cost_inr"]
    expected_loss = (fp * fp_cost) + (fn * fn_cost)
    assert math.isclose(econ["expected_loss_inr"], expected_loss, abs_tol=1e-2)

# 4. Continuous Score Validation (ROC-AUC & PR-AUC calculated from probabilities)
def test_continuous_score_calculation(client):
    res = client.get("/api/v1/metrics")
    assert res.status_code == 200
    data = res.json()
    
    assert "continuous_evaluation_held_out_test" in data
    c_eval = data["continuous_evaluation_held_out_test"]
    assert 0.5 <= c_eval["roc_auc"] <= 1.0
    assert 0.0 <= c_eval["pr_auc"] <= 1.0
    assert "continuous predicted probabilities" in c_eval["evaluation_note"]

# 5. Identity & Risk Separation in Verification Output
def test_verify_identity_and_risk_separation(client):
    payload = {
        "claimed_org": "Bajaj Finserv",
        "payment_identifier": "bajajfinserv-demo@riskpilot",
        "phone_number": "+91 86980 10101",
        "amount": 8450.0,
        "message_received": "Dear Customer, your EMI is due.",
        "velocity_1h": 1,
        "velocity_24h": 1,
        "new_device": False,
        "new_payment_destination": False,
        "hour_of_day": 14
    }
    res = client.post("/api/v1/verify/payment-request", json=payload)
    assert res.status_code == 200
    data = res.json()
    
    # Explicit separation fields
    assert "identity_status" in data
    assert data["identity_status"] == "VERIFIED"
    assert "transaction_risk" in data
    assert "score" in data["transaction_risk"]
    assert "level" in data["transaction_risk"]
    assert 0.0 <= data["transaction_risk"]["score"] <= 100.0
    assert data["transaction_risk"]["level"] in ["LOW", "MEDIUM", "HIGH"]
    assert "customer_safety_notice" in data

# 6. Phishing / Brand Spoofing Detection
def test_verify_spoofed_vpa_phishing(client):
    payload = {
        "claimed_org": "Bajaj Finserv",
        "payment_identifier": "bajaj.recovery.desk99@demo-psp",
        "phone_number": "+91 98231 44102",
        "amount": 8450.0,
        "message_received": "URGENT NOTICE: Pay immediately to avoid bank freeze and arrest warrant.",
        "velocity_1h": 2,
        "velocity_24h": 4,
        "new_device": True,
        "new_payment_destination": True,
        "hour_of_day": 11
    }
    res = client.post("/api/v1/verify/payment-request", json=payload)
    assert res.status_code == 200
    data = res.json()
    assert data["identity_status"] == "UNABLE TO VERIFY"
    assert data["evidence"]["vpa_spoof_pattern"] is True
    assert data["evidence"]["urgency_language_flag"] is True

# 7. Verified Identity with High Transaction Risk
def test_verify_anomalous_midnight_transaction(client):
    payload = {
        "claimed_org": "Swiggy",
        "payment_identifier": "swiggy-demo@riskpilot",
        "phone_number": "+91 80 6746 6724",
        "amount": 28500.0,
        "message_received": "Swiggy bulk catering authorization",
        "velocity_1h": 5,
        "velocity_24h": 9,
        "new_device": True,
        "new_payment_destination": False,
        "hour_of_day": 2
    }
    res = client.post("/api/v1/verify/payment-request", json=payload)
    assert res.status_code == 200
    data = res.json()
    assert data["identity_status"] == "VERIFIED"
    assert data["status"] == "VERIFY BEFORE PAYING"

# 8. Cost-Sensitive Dynamic Loss Calculation Endpoint
def test_calculate_dynamic_cost(client):
    res = client.get("/api/v1/metrics/calculate-cost?fp_cost=500&fn_cost=10000&threshold=0.35")
    assert res.status_code == 200
    data = res.json()
    assert data["configured_fp_cost_inr"] == 500
    assert data["configured_fn_cost_inr"] == 10000
    assert "point_metrics" in data
    assert "expected_loss" in data["point_metrics"]
    assert "prevented_loss" in data["point_metrics"]

# 9. Demonstration Registry Search
def test_registry_search(client):
    res = client.get("/api/v1/registry/search?q=Bajaj")
    assert res.status_code == 200
    data = res.json()
    assert len(data) >= 1
    assert "Bajaj" in data[0]["legal_name"]
    assert "Demonstration" in data[0]["verification_source"]

# 10. Preset Pitch Scenarios Coverage (Deterministic Verification)
def test_preset_scenarios(client):
    res = client.get("/api/v1/scenarios")
    assert res.status_code == 200
    data = res.json()
    assert len(data) == 5
    scenario_ids = [s["id"] for s in data]
    assert "scenario_a" in scenario_ids
    assert "scenario_b" in scenario_ids
    assert "scenario_c" in scenario_ids
    assert "scenario_d" in scenario_ids
    assert "scenario_e" in scenario_ids

# 11. Analyst Feedback Loop
def test_analyst_feedback(client):
    txns = client.get("/api/v1/transactions").json()
    assert len(txns) > 0
    txn_id = txns[0]["transaction_id"]
    res = client.post("/api/v1/analyst/feedback", json={
        "transaction_id": txn_id,
        "analyst_decision": "Confirmed Fraud",
        "feedback_notes": "Phase 3 audited feedback test"
    })
    assert res.status_code == 200
    assert res.json()["status"] == "success"
