from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field
from datetime import datetime

class PaymentVerificationRequest(BaseModel):
    claimed_org: str = Field(..., json_schema_extra={"example": "Bajaj Finserv"}, description="Name of the organization claimed by caller/sender")
    payment_identifier: str = Field(..., json_schema_extra={"example": "bajajfinserv-demo@riskpilot"}, description="Payment VPA or account identifier")
    phone_number: Optional[str] = Field(None, json_schema_extra={"example": "+91 86980 10101"}, description="Phone number contacting customer")
    amount: float = Field(..., gt=0, json_schema_extra={"example": 8450.0}, description="Amount requested in INR")
    message_received: Optional[str] = Field(None, json_schema_extra={"example": "Your Bajaj Finserv EMI is overdue. Pay immediately to avoid penalty."}, description="SMS, WhatsApp, or Call transcript")
    
    velocity_1h: Optional[int] = Field(1, description="Number of recent payments in last 1 hour")
    velocity_24h: Optional[int] = Field(2, description="Number of recent payments in last 24 hours")
    new_device: Optional[bool] = Field(False, description="Whether device is newly observed")
    new_payment_destination: Optional[bool] = Field(True, description="Whether this is a first-time payee destination")
    hour_of_day: Optional[int] = Field(None, description="Hour of transaction (0-23)")
    customer_account_age_days: Optional[int] = Field(365, description="Customer account age in days")

class VerificationEvidence(BaseModel):
    merchant_in_registry: bool
    registry_merchant_name: Optional[str] = None
    registry_status: Optional[str] = None
    verification_source: Optional[str] = None
    verified_identifiers: List[str] = []
    verified_phone_numbers: List[str] = []
    
    vpa_format_valid: bool
    vpa_brand_mismatch: bool
    vpa_spoof_pattern: bool
    
    amount_deviation_flag: bool
    velocity_anomaly_flag: bool
    device_anomaly_flag: bool
    urgency_language_flag: bool
    time_anomaly_flag: bool
    
    signals_summary: Dict[str, Any] = {}

class RiskScoreContribution(BaseModel):
    feature: str
    label: str
    impact: str # "INCREASES_RISK" | "DECREASES_RISK" | "NEUTRAL"
    score_delta: float
    value: Any

class TransactionRiskOutput(BaseModel):
    score: float # 0 to 100
    level: str # "LOW" | "MEDIUM" | "HIGH"

class PaymentVerificationResponse(BaseModel):
    transaction_id: str
    # Top-level decision summary
    status: str # "VERIFIED" | "VERIFY BEFORE PAYING" | "HIGH RISK" | "UNABLE TO VERIFY"
    
    # Explicit Separation of Identity vs Transaction Risk
    identity_status: str # "VERIFIED" | "UNABLE TO VERIFY" | "SUSPICIOUS"
    verification_status: str # Backward-compatible alias
    transaction_risk: TransactionRiskOutput
    
    risk_score: float # 0 to 100 (Direct numeric score)
    risk_level: str # "LOW" | "MEDIUM" | "HIGH"
    recommendation: str # "LOW RISK" | "VERIFY BEFORE PAYING" | "DO NOT PAY YET"
    
    claimed_org: str
    payment_identifier: str
    amount: float
    
    evidence: VerificationEvidence
    top_risk_factors: List[str]
    model_contributions: List[RiskScoreContribution]
    ai_summary: str
    recommended_action: str
    
    customer_safety_notice: str = (
        "Never enter your OTP, UPI PIN, CVV, password, or banking credentials into RiskPilot or share them with any caller."
    )
    disclaimer: str = (
        "Available identity evidence was matched against RiskPilot's demonstration registry. "
        "Identity verification confirms registered demo records, but does not guarantee that this specific payment request is legitimate. "
        "Always verify independently through official published channels before paying."
    )
    created_at: datetime = Field(default_factory=datetime.utcnow)

class TransactionListItem(BaseModel):
    id: int
    transaction_id: str
    customer_id: str
    merchant_name: str
    claimed_org: Optional[str]
    payment_identifier: str
    phone_number: Optional[str]
    amount: float
    risk_score: float
    risk_level: str
    verification_status: str
    identity_status: Optional[str] = None
    recommendation: str
    analyst_status: str
    created_at: datetime

    class Config:
        from_attributes = True

class TransactionDetail(TransactionListItem):
    message_received: Optional[str]
    top_risk_factors: List[str] = []
    signals: Dict[str, Any] = {}
    ai_summary: Optional[str]
    analyst_notes: Optional[str]

    class Config:
        from_attributes = True

class AnalystFeedbackCreate(BaseModel):
    transaction_id: str
    analyst_decision: str # "Confirmed Risk", "False Positive", "Confirmed Fraud", "Needs Investigation"
    feedback_notes: Optional[str] = None
    analyst_id: Optional[str] = "ANALYST_01"

class VerifiedMerchantOut(BaseModel):
    id: int
    merchant_id: str
    legal_name: str
    category: str
    verified_domains: List[str]
    verified_payment_ids: List[str]
    verified_phone_numbers: List[str]
    verification_source: str
    verification_date: str
    status: str
    notes: Optional[str]

    class Config:
        from_attributes = True

class PresetScenario(BaseModel):
    id: str
    title: str
    tagline: str
    description: str
    expected_outcome: str
    expected_risk: str
    data: PaymentVerificationRequest

class ModelCostCurvePoint(BaseModel):
    threshold: float
    precision: float
    recall: float
    f1: float
    tn: int
    fp: int
    fn: int
    tp: int
    false_positive_rate: float
    true_positive_rate: float
    expected_loss: float
    prevented_loss: float

class ModelComparisonItem(BaseModel):
    model: str
    precision: float
    recall: float
    f1: float
    pr_auc: float
    roc_auc: float

class ModelMetricsResponse(BaseModel):
    model_type: str
    dataset_split: Dict[str, Any]
    model_comparison: List[ModelComparisonItem] = []
    default_metrics_at_0_5: Dict[str, Any]
    validation_selected_operating_point: Optional[Dict[str, Any]] = None
    optimal_cost_operating_point: Dict[str, Any]
    threshold_analysis: List[ModelCostCurvePoint]
    feature_importances: List[Dict[str, Any]]
    feature_labels: Dict[str, str]

class MerchantOverviewResponse(BaseModel):
    merchant_name: str
    total_transactions: int
    high_risk_count: int
    needs_review_count: int
    verified_count: int
    amount_at_risk: float
    total_volume: float
    risk_distribution: Dict[str, int]
    daily_trend: List[Dict[str, Any]]
    recent_flagged: List[TransactionListItem]
