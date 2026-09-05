from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.models.database import engine, Base, SessionLocal
from app.services.seed_service import seed_initial_data
from app.services.ml_service import ml_service

from app.api.v1.verify import router as verify_router
from app.api.v1.transactions import router as transactions_router
from app.api.v1.metrics import router as metrics_router
from app.api.v1.registry import router as registry_router
from app.api.v1.analyst import router as analyst_router
from app.api.v1.scenarios import router as scenarios_router

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Initialize DB tables
    Base.metadata.create_all(bind=engine)
    
    # Seed initial demo data
    if settings.SEED_DEMO_DATA:
        db = SessionLocal()
        try:
            seed_initial_data(db)
        finally:
            db.close()
            
    # Load ML model
    ml_service.load_model()
    print("[RiskPilot] Application initialized successfully.")
    yield

app = FastAPI(
    title="RiskPilot API — AI Payment Risk & Verification Platform",
    description="Defensive payment risk engine with verified merchant registry, ML risk scoring, and evidence-grounded AI explanation.",
    version=settings.VERSION,
    lifespan=lifespan
)

# CORS configuration for Next.js frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount Routers
app.include_router(verify_router, prefix=settings.API_V1_STR)
app.include_router(transactions_router, prefix=settings.API_V1_STR)
app.include_router(metrics_router, prefix=settings.API_V1_STR)
app.include_router(registry_router, prefix=settings.API_V1_STR)
app.include_router(analyst_router, prefix=settings.API_V1_STR)
app.include_router(scenarios_router, prefix=settings.API_V1_STR)

@app.get("/")
def root():
    return {
        "service": "RiskPilot API",
        "status": "online",
        "version": settings.VERSION,
        "docs_url": "/docs",
        "philosophy": "Verify. Detect. Explain. Protect."
    }

@app.get("/health")
def health_check():
    return {"status": "healthy"}
