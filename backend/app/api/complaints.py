from typing import Literal

from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field, ConfigDict
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.auth_dependencies import require_roles


router = APIRouter(
    prefix="/api/complaints",
    tags=["Complaints"]
)


DEPARTMENTS = {
    "Roads": "Road Maintenance",
    "Waste": "Sanitation",
    "Drainage": "Drainage Maintenance",
    "Streetlights": "Electrical Maintenance",
    "Water Infrastructure": "Water Supply",
    "Public Facilities": "Public Works",
    "Unknown": "Manual Review",
}


class ComplaintCreate(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    category: Literal[
        "Roads",
        "Waste",
        "Drainage",
        "Streetlights",
        "Water Infrastructure",
        "Public Facilities",
        "Unknown",
    ]

    description: str = Field(min_length=1, max_length=5000)
    location: str = Field(default="", max_length=200)
    latitude: float = Field(ge=-90, le=90)
    longitude: float = Field(ge=-180, le=180)


@router.post("", status_code=201)
def create_complaint(
    complaint: ComplaintCreate,
    user: dict = Depends(require_roles("citizen")),
    db: Session = Depends(get_db)
):
    department = DEPARTMENTS[complaint.category]

    location = complaint.location or (
        f"{complaint.latitude}, {complaint.longitude}"
    )

    title = f"{complaint.category} issue at {location}"

    try:
        result = db.execute(
            text("""
                INSERT INTO complaints (
                    citizen_id,
                    category,
                    title,
                    description,
                    location_name,
                    latitude,
                    longitude,
                    department_id,
                    status
                )
                VALUES (
                    :citizen_id,
                    :category,
                    :title,
                    :description,
                    :location,
                    :latitude,
                    :longitude,
                    (
                        SELECT id FROM departments
                        WHERE name = :department
                    ),
                    'AI Triaging'
                )
                RETURNING id, category, title,
                    description, location_name,
                    latitude, longitude, status,
                    priority, created_at
            """),
            {
                "citizen_id": user["id"],
                "category": complaint.category,
                "title": title,
                "description": complaint.description,
                "location": location,
                "latitude": complaint.latitude,
                "longitude": complaint.longitude,
                "department": department,
            }
        )

        record = dict(result.mappings().one())

        db.execute(
            text("""
                INSERT INTO status_history (
                    changed_by,
                    complaint_id,
                    previous_status,
                    new_status,
                    change_source,
                    notes
                )
                VALUES (
                    :citizen_id,
                    :id,
                    NULL,
                    'AI Triaging',
                    'Citizen',
                    'Complaint registered successfully'
                )
            """),
            {"id": record["id"], "citizen_id": user["id"]}
        )

        db.commit()

    except Exception:
        db.rollback()
        raise

    return record


@router.get("")
def get_complaints(
    user: dict = Depends(require_roles("citizen", "employee", "official")),
    db: Session = Depends(get_db)
):
    result = db.execute(
        text("""
            SELECT
                c.id,
                c.category,
                c.title,
                c.description,
                c.location_name,
                c.latitude,
                c.longitude,
                c.status,
                c.priority,
                d.name AS department,
                c.created_at,
                c.updated_at
            FROM complaints c
            LEFT JOIN departments d
                ON c.department_id = d.id
            WHERE (
                :role = 'official'
                OR (
                    :role = 'citizen'
                    AND c.citizen_id = :user_id
                )
                OR (
                    :role = 'employee'
                    AND EXISTS (
                        SELECT 1 FROM assignments a
                        WHERE a.complaint_id = c.id
                        AND a.assigned_to = :user_id
                        AND a.status NOT IN ('Cancelled', 'Reassigned')
                    )
                )
            )
            ORDER BY c.created_at DESC, c.id DESC
        """),
        {"role": user["role"], "user_id": user["id"]}
    )

    return [dict(row) for row in result.mappings()]




from fastapi import HTTPException


@router.post("/{complaint_id}/approve")
def approve_complaint(
    complaint_id: int,
    user: dict = Depends(require_roles("official")),
    db: Session = Depends(get_db)
):
    try:
        complaint = db.execute(
            text("""
                SELECT id, status
                FROM complaints
                WHERE id = :id
                FOR UPDATE
            """),
            {"id": complaint_id}
        ).mappings().first()

        if complaint is None:
            raise HTTPException(
                status_code=404,
                detail="Complaint not found."
            )

        if complaint["status"] in ("Resolved", "Rejected"):
            raise HTTPException(
                status_code=409,
                detail="Complaint is already closed."
            )

        repair_photo = db.execute(
            text("""
                SELECT id
                FROM complaint_images
                WHERE complaint_id = :id
                  AND image_type = 'After'
                  AND verification_status <> 'Rejected'
                ORDER BY uploaded_at DESC, id DESC
                LIMIT 1
            """),
            {"id": complaint_id}
        ).mappings().first()

        if repair_photo is None:
            raise HTTPException(
                status_code=409,
                detail="After repair photo is required."
            )

        updated = db.execute(
            text("""
                UPDATE complaints
                SET status = 'Resolved',
                    resolved_at = NOW(),
                    updated_at = NOW(),
                    resolution_notes =
                        'Repair approved by government official.'
                WHERE id = :id
                RETURNING id, status, resolved_at, updated_at
            """),
            {"id": complaint_id}
        ).mappings().one()

        db.execute(
            text("""
                INSERT INTO status_history (
                    changed_by,
                    complaint_id,
                    previous_status,
                    new_status,
                    change_source,
                    notes
                )
                VALUES (
                    :official_id,
                    :complaint_id,
                    :previous_status,
                    'Resolved',
                    'Official',
                    :notes
                )
            """),
            {
                "official_id": user["id"],
                "complaint_id": complaint_id,
                "previous_status": complaint["status"],
                "notes": (
                    "Repair manually approved. "
                    f"After photo ID: {repair_photo['id']}"
                )
            }
        )

        record = dict(updated)
        db.commit()

        return record

    except Exception:
        db.rollback()
        raise
