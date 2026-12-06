"""FastAPI application entrypoint for FirstGig AI."""

from __future__ import annotations

import os
from contextlib import asynccontextmanager

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import Base, SessionLocal, engine
from app.routes import (
    application_routes,
    auth_routes,
    employer_routes,
    opportunity_routes,
    portfolio_routes,
    recommendation_routes,
    report_routes,
    student_routes,
)
from app.seed import seed_demo_data

load_dotenv()


@asynccontextmanager
async def lifespan(_app: FastAPI):
    """Initialize SQLite tables and seed initial demo listings on startup."""
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_demo_data(db)
    finally:
        db.close()
    yield


app = FastAPI(
    title="FirstGig AI API",
    description="AI-Powered Discovery and Matching of Small Work Opportunities for Students.",
    version="1.0.0",
    lifespan=lifespan,
)

cors_origins_env = os.getenv(
    "CORS_ORIGINS",
    "http://localhost:5173,http://127.0.0.1:5173,http://localhost:3000,http://127.0.0.1:3000",
)
allowed_origins = [origin.strip() for origin in cors_origins_env.split(",") if origin.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_routes.router)
app.include_router(student_routes.router)
app.include_router(employer_routes.router)
app.include_router(opportunity_routes.router)
app.include_router(recommendation_routes.router)
app.include_router(application_routes.router)
app.include_router(portfolio_routes.router)
app.include_router(report_routes.router)


@app.get("/api/health", tags=["Health"])
def health_check():
    """Verify API availability and active database backend."""
    return {
        "status": "ok",
        "service": "FirstGig AI",
        "database_backend": os.getenv("DATABASE_BACKEND", "sqlite"),
    }
