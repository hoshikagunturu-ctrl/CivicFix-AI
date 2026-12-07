from app.services.resolution_planner import generate_resolution_plan
from fastapi import APIRouter, Depends
from app.core.auth_dependencies import require_roles
from app.services.graph_repository import detect_relationships
from app.services.graph_persistence import save_relationships

router = APIRouter(
    prefix="/api/civicgraph",
    tags=["CivicGraph AI"]
)


@router.get("/relationships")
def get_relationships(
    user: dict = Depends(require_roles("official"))
):
    relationships = detect_relationships()

    return {
        "engine": "CivicGraph AI",
        "total_relationships": len(relationships),
        "relationships": relationships,
        "requires_human_verification": True
    }


@router.post("/analyze")
def analyze_complaints(
    user: dict = Depends(require_roles("official"))
):
    return save_relationships()

from itertools import combinations
from typing import Literal
from pydantic import BaseModel, Field
from app.services.civicgraph import analyze_relationship


class DemoIncident(BaseModel):
    id: str = Field(min_length=1, max_length=100)
    category: Literal[
        "Roads", "Waste", "Drainage",
        "Streetlights", "Water Infrastructure",
        "Public Facilities", "Unknown"
    ]
    latitude: float = Field(ge=-90, le=90)
    longitude: float = Field(ge=-180, le=180)


class DemoAnalysisRequest(BaseModel):
    complaints: list[DemoIncident] = Field(max_length=100)


@router.post("/demo-analyze")
def analyze_demo_complaints(payload: DemoAnalysisRequest):
    incidents = [
        item.model_dump()
        for item in payload.complaints
    ]

    relationships = []

    for first, second in combinations(incidents, 2):
        result = analyze_relationship(first, second)

        if result:
            relationships.append(result)

    return {
        "engine": "CivicGraph AI",
        "mode": "demo",
        "total_complaints": len(incidents),
        "resolution_plan": generate_resolution_plan(incidents, relationships),
        "total_relationships": len(relationships),
        "relationships": relationships,
        "requires_human_verification": True
    }


from datetime import datetime
from app.services.recurrence_engine import detect_recurrences


class RecurrenceIncident(DemoIncident):
    status: str
    created_at: datetime
    resolved_at: datetime | None = None


class RecurrenceRequest(BaseModel):
    complaints: list[RecurrenceIncident] = Field(max_length=100)


@router.post("/demo-recurrence")
def analyze_demo_recurrences(payload: RecurrenceRequest):

    incidents = [item.model_dump() for item in payload.complaints]

    active = [
        item for item in incidents
        if item["status"] not in ("Resolved", "Rejected")
    ]

    historical = [
        item for item in incidents
        if item["status"] == "Resolved"
        and item["resolved_at"] is not None
    ]

    recurrences = []

    for current in active:

        eligible_history = [
            previous for previous in historical
            if previous["resolved_at"].timestamp()
            < current["created_at"].timestamp()
        ]

        recurrences.extend(
            detect_recurrences(current, eligible_history)
        )

    return {
        "engine": "CivicGraph AI",
        "mode": "demo",
        "total_active_complaints": len(active),
        "total_historical_complaints": len(historical),
        "total_recurrences": len(recurrences),
        "recurrences": recurrences,
        "requires_human_verification": True,
    }


from datetime import timezone
from app.services.priority_engine import assess_priority


@router.post("/demo-priority")
def analyze_demo_priorities(payload: RecurrenceRequest):

    incidents = [item.model_dump() for item in payload.complaints]

    active = [
        item for item in incidents
        if item["status"] not in ("Resolved", "Rejected")
    ]

    historical = [
        item for item in incidents
        if item["status"] == "Resolved"
        and item["resolved_at"] is not None
    ]

    relationships = []

    for first, second in combinations(active, 2):
        result = analyze_relationship(first, second)
        if result:
            relationships.append(result)

    now = datetime.now(timezone.utc)
    priorities = []

    for current in active:

        relationship_count = sum(
            1 for link in relationships
            if current["id"] in (
                link["source_complaint_id"],
                link["target_complaint_id"],
            )
        )

        eligible_history = [
            previous for previous in historical
            if previous["resolved_at"].timestamp()
            < current["created_at"].timestamp()
        ]

        recurrence_count = len(
            detect_recurrences(current, eligible_history)
        )

        age_days = max(
            0,
            (now.timestamp() -
             current["created_at"].timestamp()) / 86400
        )

        result = assess_priority(
            category=current["category"],
            relationship_count=relationship_count,
            recurrence_count=recurrence_count,
            age_days=age_days,
            verified_safety_risk=False,
        )

        priorities.append({
            "complaint_id": current["id"],
            **result,
        })

    priorities.sort(
        key=lambda item: item["priority_score"],
        reverse=True,
    )

    return {
        "engine": "CivicGraph AI",
        "mode": "demo",
        "total_assessed": len(priorities),
        "priorities": priorities,
        "requires_human_verification": True,
    }


from app.services.resolution_verifier import assess_resolution


@router.post("/demo-verification")
def analyze_demo_verification(payload: RecurrenceRequest):

    incidents = [
        item.model_dump()
        for item in payload.complaints
        if item.status != "Rejected"
    ]

    relationships = []

    for first, second in combinations(incidents, 2):
        result = analyze_relationship(first, second)

        if result:
            relationships.append(result)

    assessments = []

    for complaint in incidents:

        result = assess_resolution(
            complaint["id"],
            incidents,
            relationships,
        )

        assessments.append(result)

    return {
        "engine": "CivicGraph AI",
        "mode": "demo",
        "total_assessed": len(assessments),
        "assessments": assessments,
        "requires_human_verification": True,
        "automatic_approval": False,
    }


from sqlalchemy import text
from sqlalchemy.orm import Session
from app.core.database import get_db


@router.get("/priorities")
def analyze_live_priorities(
    user: dict = Depends(require_roles("citizen", "official")),
    db: Session = Depends(get_db)
):
    rows = db.execute(
        text("""
            SELECT id, category, latitude, longitude,
                   status, created_at, resolved_at
            FROM complaints
            WHERE (
                :role = 'official'
                OR citizen_id = :user_id
            )
            AND status <> 'Rejected'
            ORDER BY created_at DESC
            LIMIT 100
        """),
        {
            "role": user["role"],
            "user_id": user["id"]
        }
    ).mappings().all()

    incidents = [
        RecurrenceIncident(
            **{**dict(row), "id": f"CF-DB-{row['id']}"}
        )
        for row in rows
    ]

    result = analyze_demo_priorities(
        RecurrenceRequest(complaints=incidents)
    )

    result["mode"] = "live"

    return result
