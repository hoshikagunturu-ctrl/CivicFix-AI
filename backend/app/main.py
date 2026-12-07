"""FastAPI application entry point for the CivicFix AI foundation."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings

app = FastAPI(
    title=settings.app_name,
    version="0.1.0",
    description="Foundation API service for CivicFix AI.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health", tags=["health"])
def health_check() -> dict[str, str]:
    """Minimal liveness probe for verifying the backend foundation."""
    return {"status": "ok", "service": settings.app_name}

from app.api.classification import router as classification_router

app.include_router(classification_router)

from app.api.complaints import router as complaints_router
app.include_router(complaints_router)

from app.api.auth import router as auth_router
app.include_router(auth_router)

from app.api.civicgraph import router as civicgraph_router
app.include_router(civicgraph_router)

from app.api.evidence import router as evidence_router

app.include_router(evidence_router)

from app.api.complaint_images import router as complaint_images_router
app.include_router(complaint_images_router)

