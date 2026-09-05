import uuid
import datetime
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.models.database import get_db
from app.models.models import Transaction
from app.schemas.schemas import PaymentVerificationRequest, PaymentVerificationResponse, TransactionRiskOutput
from app.services.verification_service import VerificationEngine
from app.services.ml_service import ml_service
from app.services.ai_analyst import ai_analyst

router = APIRouter(prefix="/verify", tags=["Customer Verification"])

@router.post("/payment-request", response_model=PaymentVerificationResponse)
def verify_payment_request(req: PaymentVerificationRequest, db: Session = Depends(get_db)):
    """
    Primary Customer Endpoint (Phase 2 Hardened):
    Separates Identity Verification from Behavioral ML Risk Scoring.
    Returns:
    - Overall status (VERIFIED, VERIFY BEFORE PAYING, HIGH RISK, UNABLE TO VERIFY)
    - Identity Status (VERIFIED, UNABLE TO VERIFY)
    - Transaction Risk (score: 0-100, level: LOW/MEDIUM/HIGH)
    - Grounded Evidence & Feature Contributions
    - AI Risk Analyst Narrative & Recommended Action
    - Customer Safety Notice
    """
    # 1. Identity Verification against Demonstration Registry
    identity_status, evidence, spoof_score = VerificationEngine.verify_payment_request(db, req)
    
    # 2. Behavioral ML Risk Scoring
    risk_score, risk_level, recommendation, top_factors, contributions = ml_service.predict_risk(
        req, evidence, spoof_score
    )
    
    # 3. Decision synthesis
    if identity_status == "VERIFIED" and risk_level == "LOW":
        final_status = "VERIFIED"
    elif identity_status == "VERIFIED" and risk_level != "LOW":
        final_status = "VERIFY BEFORE PAYING"
    elif risk_level == "HIGH":
        final_status = "HIGH RISK"
    else:
        final_status = "UNABLE TO VERIFY"
        
    # 4. Grounded AI Risk Analyst Explanation
    ai_summary, recommended_action = ai_analyst.generate_narrative(
        req, evidence, risk_score, risk_level, recommendation, top_factors
    )
    
    # 5. Persist to transaction audit log
    txn_id = f"TXN_{uuid.uuid4().hex[:8].upper()}"
    new_txn = Transaction(
        transaction_id=txn_id,
        customer_id="CUST_WEB_USER",
        merchant_name=evidence.registry_merchant_name or req.claimed_org,
        claimed_org=req.claimed_org,
        payment_identifier=req.payment_identifier,
        phone_number=req.phone_number,
        amount=req.amount,
        message_received=req.message_received,
        risk_score=risk_score,
        risk_level=risk_level,
        recommendation=recommendation,
        verification_status=identity_status,
        top_risk_factors=top_factors,
        signals=evidence.model_dump(),
        ai_summary=ai_summary,
        analyst_status="PENDING_REVIEW" if risk_level in ["HIGH", "MEDIUM"] else "RESOLVED"
    )
    db.add(new_txn)
    db.commit()
    
    return PaymentVerificationResponse(
        transaction_id=txn_id,
        status=final_status,
        identity_status=identity_status,
        verification_status=identity_status,
        transaction_risk=TransactionRiskOutput(
            score=risk_score,
            level=risk_level
        ),
        risk_score=risk_score,
        risk_level=risk_level,
        recommendation=recommendation,
        claimed_org=req.claimed_org,
        payment_identifier=req.payment_identifier,
        amount=req.amount,
        evidence=evidence,
        top_risk_factors=top_factors,
        model_contributions=contributions,
        ai_summary=ai_summary,
        recommended_action=recommended_action,
        created_at=datetime.datetime.now(datetime.timezone.utc)
    )
