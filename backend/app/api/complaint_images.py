from io import BytesIO
from uuid import uuid4
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from PIL import Image, ImageOps
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.auth_dependencies import require_roles
from app.services.object_storage import upload_image, delete_image

router = APIRouter(
    prefix="/api/complaint-images",
    tags=["Complaint Images"]
)

MAX_IMAGE_SIZE = 10 * 1024 * 1024


@router.post("/{complaint_id}/{image_type}", status_code=201)
def upload_complaint_image(
    complaint_id: int,
    image_type: Literal["Before", "After"],
    file: UploadFile = File(...),
    user: dict = Depends(require_roles("citizen", "official")),
    db: Session = Depends(get_db),
):
    complaint = db.execute(
        text("""
            SELECT id, citizen_id, status
            FROM complaints
            WHERE id = :id
        """),
        {"id": complaint_id}
    ).mappings().first()

    if not complaint:
        raise HTTPException(404, "Complaint not found.")

    if user["role"] == "citizen":
        if complaint["citizen_id"] != user["id"]:
            raise HTTPException(404, "Complaint not found.")
        if image_type != "Before":
            raise HTTPException(403, "Only before photos are allowed.")

    if user["role"] == "official" and image_type != "After":
        raise HTTPException(403, "Only after photos are allowed.")

    if complaint["status"] in ("Resolved", "Rejected"):
        raise HTTPException(409, "Complaint is closed.")

    content = file.file.read(MAX_IMAGE_SIZE + 1)

    if len(content) > MAX_IMAGE_SIZE:
        raise HTTPException(413, "Image exceeds 10 MB.")

    try:
        with Image.open(BytesIO(content)) as image:
            if image.format not in ("JPEG", "PNG", "WEBP"):
                raise ValueError("Unsupported format")

            if image.width * image.height > 25000000:
                raise ValueError("Image dimensions too large")

            image = ImageOps.exif_transpose(image).convert("RGB")
            buffer = BytesIO()
            image.save(buffer, format="JPEG", quality=90)
            content = buffer.getvalue()

    except Exception:
        raise HTTPException(400, "Invalid or unsupported image.")

    key = (
        f"complaints/{complaint_id}/"
        f"{image_type.lower()}/{uuid4().hex}.jpg"
    )

    try:
        upload_image(key, content, "image/jpeg")
    except Exception as exc:
        error_code = getattr(exc, "response", {}).get("Error", {}).get("Code", "N/A")
        print(
            f"Storage failure: {type(exc).__name__}, code={error_code}",
            flush=True
        )
        raise HTTPException(503, "Image storage unavailable.")

    try:
        record = db.execute(
            text("""
                INSERT INTO complaint_images (
                    complaint_id,
                    uploaded_by,
                    image_type,
                    image_url,
                    verification_status
                )
                VALUES (
                    :complaint_id,
                    :uploaded_by,
                    :image_type,
                    :image_url,
                    'Pending'
                )
                RETURNING id, complaint_id, image_type,
                          verification_status, uploaded_at
            """),
            {
                "complaint_id": complaint_id,
                "uploaded_by": user["id"],
                "image_type": image_type,
                "image_url": key,
            }
        ).mappings().one()

        result = dict(record)
        db.commit()
        return result

    except Exception:
        db.rollback()

        try:
            delete_image(key)
        except Exception:
            pass

        raise HTTPException(500, "Unable to save image record.")

from fastapi.responses import Response
from app.services.object_storage import download_image


@router.get("/{image_id}/content")
def get_complaint_image(
    image_id: int,
    user: dict = Depends(require_roles("citizen", "official")),
    db: Session = Depends(get_db),
):
    record = db.execute(
        text("""
            SELECT i.image_url, c.citizen_id
            FROM complaint_images i
            JOIN complaints c ON c.id = i.complaint_id
            WHERE i.id = :image_id
        """),
        {"image_id": image_id}
    ).mappings().first()

    if not record:
        raise HTTPException(404, "Image not found.")

    if user["role"] == "citizen":
        if record["citizen_id"] != user["id"]:
            raise HTTPException(404, "Image not found.")

    try:
        content = download_image(record["image_url"])
    except Exception as exc:
        error_code = getattr(exc, "response", {}).get("Error", {}).get("Code", "N/A")
        print(
            f"Storage failure: {type(exc).__name__}, code={error_code}",
            flush=True
        )
        raise HTTPException(503, "Image storage unavailable.")

    return Response(
        content=content,
        media_type="image/jpeg",
        headers={
            "Cache-Control": "private, no-store",
            "X-Content-Type-Options": "nosniff"
        }
    )

@router.get("/{complaint_id}")
def list_complaint_images(
    complaint_id: int,
    user: dict = Depends(require_roles("citizen", "official")),
    db: Session = Depends(get_db),
):
    complaint = db.execute(
        text("""
            SELECT id, citizen_id
            FROM complaints
            WHERE id = :id
        """),
        {"id": complaint_id}
    ).mappings().first()

    if not complaint:
        raise HTTPException(404, "Complaint not found.")

    if user["role"] == "citizen":
        if complaint["citizen_id"] != user["id"]:
            raise HTTPException(404, "Complaint not found.")

    rows = db.execute(
        text("""
            SELECT id, complaint_id, image_type,
                   verification_status, uploaded_at
            FROM complaint_images
            WHERE complaint_id = :id
            ORDER BY uploaded_at DESC, id DESC
        """),
        {"id": complaint_id}
    ).mappings().all()

    return [dict(row) for row in rows]
