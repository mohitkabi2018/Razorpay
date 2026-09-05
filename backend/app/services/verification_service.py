import re
from typing import Dict, Any, List, Optional, Tuple
from sqlalchemy.orm import Session
from app.models.models import VerifiedMerchant
from app.schemas.schemas import PaymentVerificationRequest, VerificationEvidence

class VerificationEngine:
    @staticmethod
    def normalize_vpa(vpa: str) -> str:
        if not vpa:
            return ""
        return vpa.strip().lower()

    @staticmethod
    def normalize_phone(phone: Optional[str]) -> str:
        if not phone:
            return ""
        cleaned = re.sub(r"[^\d+]", "", phone.strip())
        if not cleaned.startswith("+") and len(cleaned) == 10:
            cleaned = "+91" + cleaned
        return cleaned

    @staticmethod
    def is_valid_vpa_format(vpa: str) -> bool:
        pattern = r"^[a-zA-Z0-9.\-_]{2,64}@[a-zA-Z0-9.\-_]{2,32}$"
        return bool(re.match(pattern, vpa.strip()))

    @staticmethod
    def detect_brand_spoofing(claimed_org: str, payment_identifier: str, verified_vpas: List[str]) -> Tuple[bool, float]:
        norm_vpa = payment_identifier.lower()
        claimed_clean = re.sub(r"[^a-zA-Z0-9]", "", claimed_org.lower())
        
        # If in verified list, not spoofed
        if any(norm_vpa == v.lower() for v in verified_vpas):
            return False, 0.0
            
        org_tokens = [tok for tok in re.split(r"\s+", claimed_org.lower()) if len(tok) > 2]
        has_brand_keyword = any(tok in norm_vpa for tok in org_tokens) or (claimed_clean in norm_vpa and len(claimed_clean) > 3)
        
        phish_keywords = ["customercare", "care", "support", "officer", "recovery", "refund", "verify", "alert", "dept", "helpdesk", "emi", "desk", "billdesk", "collect"]
        has_phish_keyword = any(pk in norm_vpa for pk in phish_keywords)
        
        if has_brand_keyword and has_phish_keyword:
            return True, 0.92
        elif has_brand_keyword:
            return True, 0.65
            
        return False, 0.10

    @classmethod
    def verify_payment_request(cls, db: Session, req: PaymentVerificationRequest) -> Tuple[str, VerificationEvidence, float]:
        norm_vpa = cls.normalize_vpa(req.payment_identifier)
        norm_phone = cls.normalize_phone(req.phone_number)
        vpa_valid = cls.is_valid_vpa_format(norm_vpa)
        
        all_merchants = db.query(VerifiedMerchant).filter(VerifiedMerchant.status == "ACTIVE").all()
        
        matched_merchant: Optional[VerifiedMerchant] = None
        exact_vpa_match = False
        exact_phone_match = False
        
        claimed_org_clean = req.claimed_org.strip().lower()
        
        # 1. First check exact VPA match across all active verified merchants
        for m in all_merchants:
            vpas = [v.lower() for v in (m.verified_payment_ids or [])]
            if norm_vpa in vpas:
                matched_merchant = m
                exact_vpa_match = True
                break
                
        # 2. If no VPA match, check if claimed_org matches any registered entity
        if not matched_merchant:
            for m in all_merchants:
                m_clean = m.legal_name.lower().replace("(demo reference)", "").strip()
                if (claimed_org_clean in m_clean) or (m_clean in claimed_org_clean):
                    matched_merchant = m
                    break
        
        # Check phone match if matched merchant found
        if matched_merchant and norm_phone:
            phones = [cls.normalize_phone(p) for p in (matched_merchant.verified_phone_numbers or [])]
            if norm_phone in phones:
                exact_phone_match = True

        # Brand spoofing analysis
        verified_vpas = matched_merchant.verified_payment_ids if matched_merchant else []
        is_spoofed, spoof_score = cls.detect_brand_spoofing(req.claimed_org, norm_vpa, verified_vpas)
        
        merchant_in_reg = matched_merchant is not None
        vpa_in_reg = exact_vpa_match
        vpa_brand_mismatch = merchant_in_reg and not exact_vpa_match
        
        amount_deviation_flag = req.amount > 20000 or (req.amount > 8000 and vpa_brand_mismatch)
        velocity_anomaly_flag = (req.velocity_1h or 1) >= 3 or (req.velocity_24h or 2) >= 6
        device_anomaly_flag = bool(req.new_device)
        
        urgency_flag = False
        urgency_keywords = ["immediately", "penalty", "block", "freeze", "urgent", "overdue", "legal action", "disconnect", "suspend", "arrest", "lottery", "cashback", "recovery"]
        if req.message_received:
            msg_lower = req.message_received.lower()
            urgency_flag = any(k in msg_lower for k in urgency_keywords)
            
        time_anomaly_flag = req.hour_of_day is not None and (req.hour_of_day in [23, 0, 1, 2, 3, 4])
        
        # Identity Status determination
        if vpa_in_reg:
            identity_status = "VERIFIED"
        else:
            identity_status = "UNABLE TO VERIFY"
                
        evidence = VerificationEvidence(
            merchant_in_registry=merchant_in_reg,
            registry_merchant_name=matched_merchant.legal_name if matched_merchant else None,
            registry_status=matched_merchant.status if matched_merchant else None,
            verification_source=matched_merchant.verification_source if matched_merchant else None,
            verified_identifiers=matched_merchant.verified_payment_ids if matched_merchant else [],
            verified_phone_numbers=matched_merchant.verified_phone_numbers if matched_merchant else [],
            vpa_format_valid=vpa_valid,
            vpa_brand_mismatch=vpa_brand_mismatch,
            vpa_spoof_pattern=is_spoofed,
            amount_deviation_flag=amount_deviation_flag,
            velocity_anomaly_flag=velocity_anomaly_flag,
            device_anomaly_flag=device_anomaly_flag,
            urgency_language_flag=urgency_flag,
            time_anomaly_flag=time_anomaly_flag,
            signals_summary={
                "exact_vpa_match": exact_vpa_match,
                "exact_phone_match": exact_phone_match,
                "vpa_spoof_score": spoof_score,
                "claimed_org": req.claimed_org,
                "tested_vpa": norm_vpa,
                "tested_phone": norm_phone
            }
        )
        
        return identity_status, evidence, spoof_score
