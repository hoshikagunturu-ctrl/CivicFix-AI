from fastapi import APIRouter, UploadFile, File, HTTPException
from PIL import UnidentifiedImageError
from app.services.evidence_integrity import (
    analyze_image_evidence,
    extract_evidence_metadata
)

router = APIRouter(
    prefix="/api/evidence",
    tags=["Evidence Integrity"]
)

@router.post("/analyze")
def analyze_evidence(file: UploadFile = File(...)):
    image_bytes = file.file.read(10 * 1024 * 1024 + 1)

    if len(image_bytes) > 10 * 1024 * 1024:
        raise HTTPException(
            status_code=413,
            detail="Image exceeds 10 MB limit"
        )

    try:
        evidence = analyze_image_evidence(image_bytes)
        metadata = extract_evidence_metadata(image_bytes)

        return {
            "engine": "CivicFix Evidence Integrity",
            "evidence": evidence,
            "metadata": metadata,
            "ai_generated_detection": "Not assessed",
            "requires_manual_review": True
        }

    except (ValueError, UnidentifiedImageError, OSError):
        raise HTTPException(
            status_code=400,
            detail="Invalid or unsupported image"
        )

from app.services.evidence_integrity import compare_image_hashes

@router.post("/compare")
def compare_evidence(
    first: UploadFile = File(...),
    second: UploadFile = File(...)
):
    limit = 10 * 1024 * 1024

    first_bytes = first.file.read(limit + 1)
    second_bytes = second.file.read(limit + 1)

    if len(first_bytes) > limit or len(second_bytes) > limit:
        raise HTTPException(
            status_code=413,
            detail="Image exceeds 10 MB limit"
        )

    try:
        a = analyze_image_evidence(first_bytes)
        b = analyze_image_evidence(second_bytes)

        comparison = compare_image_hashes(
            a["perceptual_hash"],
            b["perceptual_hash"]
        )

        return {
            "exact_duplicate": a["sha256"] == b["sha256"],
            "visual_comparison": comparison,
            "authenticity_status": "Not verified",
            "requires_manual_review": True
        }

    except (ValueError, UnidentifiedImageError, OSError):
        raise HTTPException(
            status_code=400,
            detail="Invalid or unsupported image"
        )

from pydantic import BaseModel, Field
from app.services.evidence_integrity import (
    verify_evidence_location,
    verify_evidence_timestamp
)

class EvidenceContext(BaseModel):
    complaint_lat: float = Field(ge=-90, le=90)
    complaint_lon: float = Field(ge=-180, le=180)
    evidence_lat: float = Field(ge=-90, le=90)
    evidence_lon: float = Field(ge=-180, le=180)
    complaint_time: str
    evidence_time: str

@router.post("/verify-context")
def verify_context(data: EvidenceContext):
    try:
        location = verify_evidence_location(
            data.complaint_lat,
            data.complaint_lon,
            data.evidence_lat,
            data.evidence_lon
        )

        timestamp = verify_evidence_timestamp(
            data.complaint_time,
            data.evidence_time
        )

        return {
            "location": location,
            "timestamp": timestamp,
            "authenticity_status": "Not verified",
            "requires_manual_review": True
        }

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

from PIL import Image
from io import BytesIO
from app.services.ai_image_detector import (
    detect_ai_generated_image
)

@router.post("/detect-ai")
def detect_ai_evidence(file: UploadFile = File(...)):
    limit = 10 * 1024 * 1024
    image_bytes = file.file.read(limit + 1)

    if len(image_bytes) > limit:
        raise HTTPException(
            status_code=413,
            detail="Image exceeds 10 MB limit"
        )

    try:
        analyze_image_evidence(image_bytes)

        with Image.open(BytesIO(image_bytes)) as image:
            return detect_ai_generated_image(image)

    except (ValueError, UnidentifiedImageError, OSError):
        raise HTTPException(
            status_code=400,
            detail="Invalid or unsupported image"
        )

from typing import Annotated

ImageHashValue = Annotated[
    str,
    Field(pattern=r"^[0-9a-fA-F]{16}$")
]

SHA256Value = Annotated[
    str,
    Field(pattern=r"^[0-9a-fA-F]{64}$")
]

class StoredImageHash(BaseModel):
    complaint_id: str
    sha256: SHA256Value
    perceptual_hash: ImageHashValue

class DuplicateCheckRequest(BaseModel):
    sha256: SHA256Value
    perceptual_hash: ImageHashValue
    existing_images: list[StoredImageHash] = Field(
        default_factory=list,
        max_length=500
    )

@router.post("/check-duplicates")
def check_duplicates(data: DuplicateCheckRequest):
    matches = []

    for existing in data.existing_images:
        exact = (
            data.sha256.lower()
            == existing.sha256.lower()
        )

        comparison = compare_image_hashes(
            data.perceptual_hash.lower(),
            existing.perceptual_hash.lower()
        )

        if exact or comparison["possible_duplicate"]:
            matches.append({
                "complaint_id": existing.complaint_id,
                "match_type": (
                    "Exact Duplicate"
                    if exact
                    else "Possible Duplicate"
                ),
                "exact_duplicate": exact,
                "visual_comparison": comparison
            })

    return {
        "engine": "CivicFix Duplicate Detection",
        "total_checked": len(data.existing_images),
        "duplicate_detected": bool(matches),
        "total_matches": len(matches),
        "matches": matches,
        "requires_manual_review": True
    }
