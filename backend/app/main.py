"""FastAPI application entrypoint for FirstGig AI."""

from __future__ import annotations

from contextlib import asynccontextmanager
import os

from dotenv import load_dotenv
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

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
allowed_origins = [
    origin.strip().rstrip("/") for origin in cors_origins_env.split(",") if origin.strip()
]
allow_wildcard = "*" in allowed_origins
cors_origin_regex = os.getenv(
    "CORS_ORIGIN_REGEX",
    r"^https://([a-zA-Z0-9-]+\.)?onrender\.com$",
).strip() or None

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"] if allow_wildcard else allowed_origins,
    allow_origin_regex=None if allow_wildcard else cors_origin_regex,
    allow_credentials=False if allow_wildcard else True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(Exception)
async def unhandled_exception_handler(_request: Request, _exc: Exception):
    """Ensure unexpected errors still return clean JSON instead of crashing responses."""
    return JSONResponse(
        status_code=500,
        content={"detail": "An internal server error occurred. Please try again."},
    )


app.include_router(auth_routes.router)
app.include_router(student_routes.router)
app.include_router(employer_routes.router)
app.include_router(opportunity_routes.router)
app.include_router(recommendation_routes.router)
app.include_router(application_routes.router)
app.include_router(portfolio_routes.router)
app.include_router(report_routes.router)


@app.get("/", tags=["Health"])
def root():
    """Root endpoint confirming API availability."""
    return {
        "status": "ok",
        "service": "FirstGig AI API",
        "health": "/api/health",
        "docs": "/docs",
    }


@app.get("/api/health", tags=["Health"])
def health_check():
    """Verify API availability and active database backend."""
    return {
        "status": "ok",
        "service": "FirstGig AI",
        "database_backend": os.getenv("DATABASE_BACKEND", "sqlite"),
    }
