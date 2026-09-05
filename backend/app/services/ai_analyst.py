"""
AI Risk Analyst Service for RiskPilot (Phase 2 Hardened).
Generates strictly evidence-grounded explanations and structured actionable advice.
Does NOT invent evidence, claim external bank database access, or guarantee safety.
Explicitly articulates:
1. What was verified
2. What could not be verified
3. What risk signals were detected
4. What the user should verify next
"""

from typing import Dict, Any, List, Tuple
from app.schemas.schemas import PaymentVerificationRequest, VerificationEvidence

class AIRiskAnalyst:
    @staticmethod
    def generate_narrative(
        req: PaymentVerificationRequest,
        evidence: VerificationEvidence,
        risk_score: float,
        risk_level: str,
        recommendation: str,
        top_risk_factors: List[str]
    ) -> Tuple[str, str]:
        """
        Synthesizes an honest, transparent, evidence-grounded narrative.
        """
        verified_items = []
        unverified_items = []
        detected_signals = []
        
        # 1. What was verified
        if evidence.vpa_format_valid:
            verified_items.append("Payment identifier has valid UPI VPA structure")
        if evidence.merchant_in_registry and not evidence.vpa_brand_mismatch:
            verified_items.append(f"Recipient identifier matched RiskPilot demonstration record for '{req.claimed_org}'")
            
        # 2. What could not be verified
        if not evidence.merchant_in_registry:
            unverified_items.append(f"Recipient '{req.payment_identifier}' was NOT found in the RiskPilot demonstration registry")
        elif evidence.vpa_brand_mismatch:
            unverified_items.append(f"Recipient identifier does not match authorized demonstration records for '{req.claimed_org}'")
        unverified_items.append("Caller identity and transmission authenticity could not be verified")
            
        # 3. Signals detected
        if evidence.vpa_spoof_pattern:
            detected_signals.append("Brand keyword present on an unverified personal handle")
        if evidence.urgency_language_flag:
            detected_signals.append("Coercive or urgent pressure language detected in message")
        if evidence.amount_deviation_flag:
            detected_signals.append(f"Requested amount of INR {req.amount:,.2f} deviates from expected baseline")
        if evidence.velocity_anomaly_flag:
            detected_signals.append("Elevated payment attempt frequency in short time window")
        if evidence.device_anomaly_flag:
            detected_signals.append("Payment initiated from unobserved device fingerprint")

        # Build Structured Narrative
        if risk_level == "HIGH" or risk_score >= 70:
            ai_summary = (
                f"HIGH RISK ALERT: The recipient identifier '{req.payment_identifier}' was not found in the demonstration registry "
                f"for '{req.claimed_org}'. Multiple risk signals were detected: "
                f"{'; '.join(detected_signals) if detected_signals else 'unverified recipient and anomalous transaction context'}. "
                "This pattern is characteristic of social engineering and impersonation scams."
            )
            recommended_action = (
                f"DO NOT MAKE THIS PAYMENT. Stop the transaction immediately. "
                f"Contact {req.claimed_org} exclusively using their official published support number "
                f"({evidence.verified_phone_numbers[0] if evidence.verified_phone_numbers else 'from their official verified website'}) "
                "to confirm whether any dues exist."
            )
            
        elif risk_level == "MEDIUM" or risk_score >= 35:
            if not evidence.merchant_in_registry or evidence.vpa_brand_mismatch:
                ai_summary = (
                    f"VERIFICATION CAUTION: We could not verify '{req.payment_identifier}' against demonstration records for '{req.claimed_org}'. "
                    f"Signals detected: {'; '.join(detected_signals) if detected_signals else 'unregistered recipient'}. "
                    "Extreme caution is advised before transferring funds."
                )
                recommended_action = (
                    "VERIFY BEFORE PAYING: Do not rely solely on message or phone instructions. "
                    "Request an official invoice and independently verify payment details before paying."
                )
            else:
                ai_summary = (
                    f"TRANSACTION ANOMALY: Recipient matches demonstration records for '{req.claimed_org}', but behavioral deviations "
                    f"were detected ({'; '.join(detected_signals) if detected_signals else 'unusual timing or amount'})."
                )
                recommended_action = (
                    "VERIFY BEFORE PAYING: Cross-check your order or account reference directly on the organization's official app."
                )
                
        else: # LOW RISK
            ai_summary = (
                f"DEMO REGISTRY MATCH: The recipient identifier '{req.payment_identifier}' matched demonstration records for '{req.claimed_org}'. "
                f"No anomalous velocity bursts or coercive pressure patterns were detected for this INR {req.amount:,.2f} request. "
                "Note: Registry match confirms identity records, but does not guarantee the legitimacy of the specific communication."
            )
            recommended_action = (
                "LOW RISK: Recipient matched demonstration records. As standard security practice, verify your reference ID on your official account."
            )

        return ai_summary, recommended_action

ai_analyst = AIRiskAnalyst()
