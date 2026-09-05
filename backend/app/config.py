import os
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "RiskPilot API"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api/v1"
    
    # SQLite / PostgreSQL DB URL
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./riskpilot.db")
    
    # Model paths
    MODEL_PATH: str = os.getenv("MODEL_PATH", "ml/models/riskpilot_xgb_model.joblib")
    METRICS_PATH: str = os.getenv("METRICS_PATH", "ml/models/model_metrics.json")
    
    # Default Cost parameters
    DEFAULT_FP_COST: float = 350.0  # ₹ Friction/lost business cost
    DEFAULT_FN_COST: float = 8500.0 # ₹ Average scam/fraud loss
    
    # Demo and Seed controls
    SEED_DEMO_DATA: bool = True

    class Config:
        case_sensitive = True

settings = Settings()
