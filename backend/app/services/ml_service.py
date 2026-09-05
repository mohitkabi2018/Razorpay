import os
import joblib
import numpy as np
import pandas as pd
from typing import Dict, Any, List, Tuple
from app.config import settings
from app.schemas.schemas import PaymentVerificationRequest, VerificationEvidence, RiskScoreContribution

FEATURES = [
    "amount", "amount_deviation", "velocity_1h", "velocity_24h",
    "new_device", "new_payment_destination", "hour_of_day",
    "weekend_indicator", "account_age_days", "prev_failed_attempts",
    "is_unverified_merchant", "vpa_spoof_score", "urgency_language_score",
    "location_anomaly_score"
]

FEATURE_LABELS = {
    "amount": "Transaction Amount (₹)",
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

class MLRiskService:
    def __init__(self):
        self.model = None
        self.load_model()
        
    def load_model(self):
        if os.path.exists(settings.MODEL_PATH):
            try:
                self.model = joblib.load(settings.MODEL_PATH)
                print(f"[ML Service] Model loaded successfully from {settings.MODEL_PATH}")
            except Exception as e:
                print(f"[ML Service] Error loading model: {e}")
                self.model = None
        else:
            print(f"[ML Service] Model file not found at {settings.MODEL_PATH}, will initialize baseline heuristic scoring.")
            self.model = None

    def construct_feature_vector(
        self,
        req: PaymentVerificationRequest,
        evidence: VerificationEvidence,
        spoof_score: float
    ) -> Tuple[pd.DataFrame, Dict[str, Any]]:
        baseline_avg = 2500.0
        baseline_std = 1500.0
        amount_dev = max(-2.0, min(10.0, (req.amount - baseline_avg) / baseline_std))
        
        velocity_1h = req.velocity_1h if req.velocity_1h is not None else 1
        velocity_24h = req.velocity_24h if req.velocity_24h is not None else 2
        new_dev = 1 if req.new_device else 0
        new_dest = 1 if req.new_payment_destination else (0 if evidence.merchant_in_registry and not evidence.vpa_brand_mismatch else 1)
        
        hour = req.hour_of_day if req.hour_of_day is not None else 14
        weekend = 0
        account_age = req.customer_account_age_days or 365
        prev_failed = 0
        
        is_unverified = 0 if (evidence.merchant_in_registry and not evidence.vpa_brand_mismatch) else 1
        
        urgency_score = 0.85 if evidence.urgency_language_flag else 0.05
        loc_anomaly = 0.70 if evidence.device_anomaly_flag else 0.10
        
        row = {
            "amount": float(req.amount),
            "amount_deviation": float(amount_dev),
            "velocity_1h": int(velocity_1h),
            "velocity_24h": int(velocity_24h),
            "new_device": int(new_dev),
            "new_payment_destination": int(new_dest),
            "hour_of_day": int(hour),
            "weekend_indicator": int(weekend),
            "account_age_days": int(account_age),
            "prev_failed_attempts": int(prev_failed),
            "is_unverified_merchant": int(is_unverified),
            "vpa_spoof_score": float(spoof_score),
            "urgency_language_score": float(urgency_score),
            "location_anomaly_score": float(loc_anomaly)
        }
        
        return pd.DataFrame([row])[FEATURES], row

    def predict_risk(
        self,
        req: PaymentVerificationRequest,
        evidence: VerificationEvidence,
        spoof_score: float
    ) -> Tuple[float, str, str, List[str], List[RiskScoreContribution]]:
        df_feat, raw_dict = self.construct_feature_vector(req, evidence, spoof_score)
        
        if self.model is not None:
            try:
                prob = float(self.model.predict_proba(df_feat)[0, 1])
            except Exception as e:
                print(f"[ML Service] Model inference error ({e}), using fallback.")
                prob = self._heuristic_fallback(raw_dict, evidence)
        else:
            prob = self._heuristic_fallback(raw_dict, evidence)
            
        risk_score = round(prob * 100.0, 1)
        risk_score = max(0.0, min(100.0, risk_score))
        
        if risk_score >= 70.0:
            risk_level = "HIGH"
            recommendation = "DO NOT PAY YET"
        elif risk_score >= 35.0:
            risk_level = "MEDIUM"
            recommendation = "VERIFY BEFORE PAYING"
        else:
            risk_level = "LOW"
            recommendation = "LOW RISK"

        contributions, top_factors = self._calculate_contributions(raw_dict, risk_score, evidence)
        return risk_score, risk_level, recommendation, top_factors, contributions

    def _heuristic_fallback(self, f: Dict[str, Any], evidence: VerificationEvidence) -> float:
        score = 0.10
        if f["is_unverified_merchant"] == 1:
            score += 0.35
        if f["vpa_spoof_score"] > 0.5:
            score += 0.30
        if f["urgency_language_score"] > 0.5:
            score += 0.15
        if f["new_device"] == 1:
            score += 0.10
        if f["amount"] > 15000:
            score += 0.10
        if f["velocity_1h"] >= 3:
            score += 0.15
        if evidence.vpa_brand_mismatch:
            score += 0.25
        return min(0.98, max(0.02, score))

    def _calculate_contributions(
        self,
        raw_dict: Dict[str, Any],
        risk_score: float,
        evidence: VerificationEvidence
    ) -> Tuple[List[RiskScoreContribution], List[str]]:
        contributions = []
        top_factors = []
        
        if raw_dict["is_unverified_merchant"] == 1:
            contributions.append(RiskScoreContribution(
                feature="is_unverified_merchant",
                label="Unverified Merchant / Identifier Not Found",
                impact="INCREASES_RISK",
                score_delta=+28.0,
                value="Not in Verified Registry"
            ))
            top_factors.append("Payment identifier not found in verified registry")
        else:
            contributions.append(RiskScoreContribution(
                feature="is_unverified_merchant",
                label="Verified Merchant Record",
                impact="DECREASES_RISK",
                score_delta=-25.0,
                value="Active in Registry"
            ))

        if raw_dict["vpa_spoof_score"] >= 0.5:
            contributions.append(RiskScoreContribution(
                feature="vpa_spoof_score",
                label="Brand Keyword on Personal/Generic UPI Handle",
                impact="INCREASES_RISK",
                score_delta=+22.0,
                value=f"Spoof pattern confidence {int(raw_dict['vpa_spoof_score']*100)}%"
            ))
            top_factors.append("Claimed brand name on unverified personal UPI handle")
        elif evidence.vpa_brand_mismatch:
            top_factors.append("Claimed organization identity could not be verified")

        if raw_dict["urgency_language_score"] >= 0.5:
            contributions.append(RiskScoreContribution(
                feature="urgency_language_score",
                label="High-Pressure Coercion / Urgency Wording",
                impact="INCREASES_RISK",
                score_delta=+18.0,
                value="Detected urgent coercive keywords"
            ))
            top_factors.append("High-pressure urgency or legal threat cues detected in message")

        if raw_dict["amount"] > 15000 or raw_dict["amount_deviation"] > 2.5:
            contributions.append(RiskScoreContribution(
                feature="amount_deviation",
                label="Unusual Amount Deviation",
                impact="INCREASES_RISK",
                score_delta=+14.0,
                value=f"₹{raw_dict['amount']:,.2f} (Z-score +{raw_dict['amount_deviation']:.1f})"
            ))
            top_factors.append("Requested amount is significantly higher than historical baseline")

        if raw_dict["new_device"] == 1:
            contributions.append(RiskScoreContribution(
                feature="new_device",
                label="New Unrecognized Device Fingerprint",
                impact="INCREASES_RISK",
                score_delta=+12.0,
                value="New Device"
            ))
            top_factors.append("Payment initiated from previously unobserved device")
            
        if raw_dict["new_payment_destination"] == 1 and raw_dict["is_unverified_merchant"] == 1:
            contributions.append(RiskScoreContribution(
                feature="new_payment_destination",
                label="First-time Payee Destination",
                impact="INCREASES_RISK",
                score_delta=+10.0,
                value="First Time"
            ))
            top_factors.append("First-time transfer destination for this customer")

        if raw_dict["velocity_1h"] >= 3:
            contributions.append(RiskScoreContribution(
                feature="velocity_1h",
                label="High 1-Hour Velocity Burst",
                impact="INCREASES_RISK",
                score_delta=+15.0,
                value=f"{raw_dict['velocity_1h']} attempts / hour"
            ))
            top_factors.append("Elevated transaction velocity within short time window")

        if not top_factors:
            top_factors.append("Payment identifier matches active official merchant record")
            top_factors.append("Transaction amount and frequency are within expected limits")

        return contributions, top_factors[:4]

ml_service = MLRiskService()
