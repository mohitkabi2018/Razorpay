import datetime
from sqlalchemy import Column, Integer, String, Float, Boolean, Text, DateTime, JSON
from app.models.database import Base

class VerifiedMerchant(Base):
    __tablename__ = "verified_merchants"

    id = Column(Integer, primary_key=True, index=True)
    merchant_id = Column(String(64), unique=True, index=True, nullable=False)
    legal_name = Column(String(255), index=True, nullable=False)
    category = Column(String(100), default="financial_services")
    verified_domains = Column(JSON, default=list) # e.g. ["bajajfinserv.in", "bajajfinserv.co.in"]
    verified_payment_ids = Column(JSON, default=list) # e.g. ["bajajfinserv@icici", "bajajpay@hdfcbank"]
    verified_phone_numbers = Column(JSON, default=list) # e.g. ["+918698010101", "+912071576403"]
    verification_source = Column(String(255), default="Direct RBI/NPCI Demonstration Registry")
    verification_date = Column(String(64), default=lambda: datetime.datetime.now().strftime("%Y-%m-%d"))
    status = Column(String(32), default="ACTIVE") # ACTIVE, SUSPENDED, PENDING_REVIEW
    notes = Column(Text, nullable=True)

class Transaction(Base):
    __tablename__ = "transactions"

    id = Column(Integer, primary_key=True, index=True)
    transaction_id = Column(String(64), unique=True, index=True, nullable=False)
    customer_id = Column(String(64), index=True, default="CUST_DEMO")
    merchant_name = Column(String(255), index=True, nullable=False)
    claimed_org = Column(String(255), nullable=True)
    payment_identifier = Column(String(255), index=True, nullable=False)
    phone_number = Column(String(64), nullable=True)
    amount = Column(Float, nullable=False)
    message_received = Column(Text, nullable=True)
    
    # ML and Risk outputs
    risk_score = Column(Float, default=0.0) # 0 to 100
    risk_level = Column(String(32), default="LOW") # LOW, MEDIUM, HIGH
    recommendation = Column(String(64), default="LOW RISK") # LOW RISK, VERIFY BEFORE PAYING, HIGH RISK / DO NOT PAY YET
    verification_status = Column(String(32), default="UNABLE TO VERIFY") # VERIFIED, UNABLE TO VERIFY, SUSPICIOUS
    
    top_risk_factors = Column(JSON, default=list)
    signals = Column(JSON, default=dict)
    ai_summary = Column(Text, nullable=True)
    
    # Analyst Workflow
    analyst_status = Column(String(64), default="PENDING_REVIEW") # PENDING_REVIEW, CONFIRMED_RISK, FALSE_POSITIVE, CONFIRMED_FRAUD, RESOLVED
    analyst_notes = Column(Text, nullable=True)
    
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class AnalystFeedback(Base):
    __tablename__ = "analyst_feedback"

    id = Column(Integer, primary_key=True, index=True)
    transaction_id = Column(String(64), index=True, nullable=False)
    analyst_decision = Column(String(64), nullable=False) # Confirmed Risk, False Positive, Confirmed Fraud, Needs Investigation
    feedback_notes = Column(Text, nullable=True)
    analyst_id = Column(String(64), default="ANALYST_01")
    cost_impact_inr = Column(Float, default=0.0)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class RiskRule(Base):
    __tablename__ = "risk_rules"

    id = Column(Integer, primary_key=True, index=True)
    rule_name = Column(String(128), unique=True, nullable=False)
    condition_type = Column(String(64), nullable=False) # VELOCITY, AMOUNT_DEVIATION, UNVERIFIED_URGENT, NIGHT_ANOMALY
    threshold_value = Column(Float, nullable=False)
    action = Column(String(64), default="FLAG_FOR_REVIEW") # FLAG_FOR_REVIEW, BLOCK, STEP_UP_AUTH
    is_active = Column(Boolean, default=True)
    description = Column(Text, nullable=True)
