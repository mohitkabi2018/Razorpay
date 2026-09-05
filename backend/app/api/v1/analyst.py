from typing import List, Optional, Dict, Any
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.models.database import get_db
from app.models.models import Transaction, AnalystFeedback, RiskRule
from app.schemas.schemas import AnalystFeedbackCreate

router = APIRouter(prefix="/analyst", tags=["Risk Analyst Actions"])

@router.post("/feedback")
def submit_analyst_feedback(payload: AnalystFeedbackCreate, db: Session = Depends(get_db)):
    """
    Records human risk analyst ground-truth feedback:
    - Confirmed Risk
    - False Positive
    - Confirmed Fraud
    - Needs Investigation
    Updates the transaction state and logs to feedback store.
    """
    txn = db.query(Transaction).filter(Transaction.transaction_id == payload.transaction_id).first()
    if not txn:
        raise HTTPException(status_code=404, detail="Transaction not found")
        
    status_map = {
        "Confirmed Risk": "CONFIRMED_RISK",
        "False Positive": "FALSE_POSITIVE",
        "Confirmed Fraud": "CONFIRMED_FRAUD",
        "Needs Investigation": "NEEDS_INVESTIGATION"
    }
    
    txn.analyst_status = status_map.get(payload.analyst_decision, "PENDING_REVIEW")
    if payload.feedback_notes:
        txn.analyst_notes = payload.feedback_notes
        
    feedback = AnalystFeedback(
        transaction_id=payload.transaction_id,
        analyst_decision=payload.analyst_decision,
        feedback_notes=payload.feedback_notes,
        analyst_id=payload.analyst_id or "ANALYST_01"
    )
    db.add(feedback)
    db.commit()
    
    return {
        "status": "success",
        "message": f"Analyst review updated transaction {payload.transaction_id} to '{payload.analyst_decision}'",
        "transaction_id": payload.transaction_id,
        "analyst_status": txn.analyst_status
    }

@router.get("/rules")
def get_risk_rules(db: Session = Depends(get_db)):
    rules = db.query(RiskRule).all()
    return rules

@router.post("/rules/{rule_id}/toggle")
def toggle_risk_rule(rule_id: int, db: Session = Depends(get_db)):
    rule = db.query(RiskRule).filter(RiskRule.id == rule_id).first()
    if not rule:
        raise HTTPException(status_code=404, detail="Rule not found")
    rule.is_active = not rule.is_active
    db.commit()
    return {"rule_id": rule.id, "rule_name": rule.rule_name, "is_active": rule.is_active}
