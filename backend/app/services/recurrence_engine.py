from app.services.civicgraph import distance_meters

RECURRENCE_RADIUS_METERS = 100


def detect_recurrences(current, historical_complaints):
    matches = []

    for previous in historical_complaints:

        if current["id"] == previous["id"]:
            continue

        if previous.get("status") != "Resolved":
            continue

        if current["category"] != previous["category"]:
            continue

        distance = distance_meters(
            current["latitude"],
            current["longitude"],
            previous["latitude"],
            previous["longitude"],
        )

        if distance > RECURRENCE_RADIUS_METERS:
            continue

        matches.append({
            "current_complaint_id": current["id"],
            "previous_complaint_id": previous["id"],
            "relationship_type": "Recurring",
            "category": current["category"],
            "distance_meters": round(distance, 2),
            "reasoning": (
                "A similar issue was previously marked "
                "resolved near this location."
            ),
            "recommended_action": (
                "Review previous resolution history "
                "and investigate possible underlying causes."
            ),
            "verification_status": "Pending",
            "requires_human_verification": True,
        })

    return sorted(
        matches,
        key=lambda item: item["distance_meters"]
    )
