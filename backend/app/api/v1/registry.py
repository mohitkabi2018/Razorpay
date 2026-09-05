from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from app.models.database import get_db
from app.models.models import VerifiedMerchant
from app.schemas.schemas import VerifiedMerchantOut

router = APIRouter(prefix="/registry", tags=["Verified Merchant Registry"])

@router.get("/search", response_model=List[VerifiedMerchantOut])
def search_registry(
    q: Optional[str] = Query(None, description="Search query across legal name, domain, VPA or phone"),
    category: Optional[str] = Query(None, description="Filter by business category"),
    status: Optional[str] = Query("ACTIVE", description="Registry status"),
    db: Session = Depends(get_db)
):
    query = db.query(VerifiedMerchant)
    
    if status:
        query = query.filter(VerifiedMerchant.status == status.upper())
    if category:
        query = query.filter(VerifiedMerchant.category.ilike(f"%{category}%"))
        
    merchants = query.all()
    
    if q:
        q_clean = q.strip().lower()
        results = []
        for m in merchants:
            match = False
            if q_clean in m.legal_name.lower():
                match = True
            elif any(q_clean in v.lower() for v in (m.verified_payment_ids or [])):
                match = True
            elif any(q_clean in d.lower() for d in (m.verified_domains or [])):
                match = True
            elif any(q_clean in p for p in (m.verified_phone_numbers or [])):
                match = True
            if match:
                results.append(m)
        return results
        
    return merchants

@router.get("/merchants/{merchant_id}", response_model=VerifiedMerchantOut)
def get_merchant(merchant_id: str, db: Session = Depends(get_db)):
    merchant = db.query(VerifiedMerchant).filter(VerifiedMerchant.merchant_id == merchant_id).first()
    if not merchant:
        raise HTTPException(status_code=404, detail="Merchant not found in registry")
    return merchant
