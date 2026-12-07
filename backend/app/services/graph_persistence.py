import json

from sqlalchemy import text
from app.core.database import SessionLocal
from app.services.graph_repository import detect_relationships


def save_relationships():
    relationships = detect_relationships()
    inserted = 0

    with SessionLocal() as db:
        try:
            for relationship in relationships:
                result = db.execute(
                    text("""
                        INSERT INTO incident_relationships (
                            source_complaint_id,
                            target_complaint_id,
                            relationship_type,
                            distance_meters,
                            reasoning,
                            evidence,
                            verification_status
                        )
                        VALUES (
                            :source_id,
                            :target_id,
                            :relationship_type,
                            :distance,
                            :reasoning,
                            CAST(:evidence AS jsonb),
                            'Pending'
                        )
                        ON CONFLICT (
                            source_complaint_id,
                            target_complaint_id,
                            relationship_type
                        )
                        DO NOTHING
                    """),
                    {
                        "source_id": relationship["source_complaint_id"],
                        "target_id": relationship["target_complaint_id"],
                        "relationship_type": relationship["relationship_type"],
                        "distance": relationship["distance_meters"],
                        "reasoning": relationship["reasoning"],
                        "evidence": json.dumps({
                            "method": "CivicGraph rule-based spatial analysis",
                            "requires_human_verification": True
                        }),
                    },
                )

                inserted += result.rowcount

            db.commit()

        except Exception:
            db.rollback()
            raise

    return {
        "detected": len(relationships),
        "new_relationships_saved": inserted,
        "status": "success"
    }
