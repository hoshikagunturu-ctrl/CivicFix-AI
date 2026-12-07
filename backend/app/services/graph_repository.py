from sqlalchemy import text
from app.core.database import SessionLocal
from app.services.civicgraph import (
    analyze_relationship,
    SEARCH_RADIUS_METERS,
)


def detect_relationships():
    with SessionLocal() as db:
        pairs = db.execute(
            text("""
                SELECT
                    a.id AS first_id,
                    a.category AS first_category,
                    a.latitude AS first_latitude,
                    a.longitude AS first_longitude,
                    b.id AS second_id,
                    b.category AS second_category,
                    b.latitude AS second_latitude,
                    b.longitude AS second_longitude
                FROM complaints a
                JOIN complaints b
                    ON a.id < b.id
                WHERE ST_DWithin(
                    a.geom,
                    b.geom,
                    :radius
                )
                AND a.status NOT IN ('Resolved', 'Rejected')
                AND b.status NOT IN ('Resolved', 'Rejected')
            """),
            {"radius": SEARCH_RADIUS_METERS},
        ).mappings().all()

        relationships = []

        for row in pairs:
            first = {
                "id": row["first_id"],
                "category": row["first_category"],
                "latitude": float(row["first_latitude"]),
                "longitude": float(row["first_longitude"]),
            }

            second = {
                "id": row["second_id"],
                "category": row["second_category"],
                "latitude": float(row["second_latitude"]),
                "longitude": float(row["second_longitude"]),
            }

            relationship = analyze_relationship(first, second)

            if relationship:
                relationships.append(relationship)

        return relationships
