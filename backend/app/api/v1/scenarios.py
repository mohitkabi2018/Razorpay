from typing import List
from fastapi import APIRouter
from app.schemas.schemas import PresetScenario
from app.services.seed_service import PRESET_SCENARIOS

router = APIRouter(prefix="/scenarios", tags=["Preset Demo Scenarios"])

@router.get("", response_model=List[PresetScenario])
def get_preset_scenarios():
    """
    Returns the 5 canonical demonstration scenarios for the 5-minute pitch:
    - Scenario A: Verified Merchant (Bajaj Finserv) -> Verified Low Risk
    - Scenario B: Brand Impersonation / Unknown Identifier -> High Risk / Unable to Verify
    - Scenario C: Verified Merchant + Anomalous Midnight Transaction -> Suspicious / Verify Before Paying
    - Scenario D: Routine Order (Zomato/Swiggy) -> Low Risk
    - Scenario E: Electricity Disconnection Phishing Scam -> High Risk / Coercive Alert
    """
    return PRESET_SCENARIOS
