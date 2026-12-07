from math import radians, sin, cos, sqrt, asin

RELATIONSHIP_RULES = {
    ("Waste", "Drainage"):
        "Waste accumulation may contribute to drainage blockage.",

    ("Drainage", "Roads"):
        "Drainage failure may contribute to waterlogging and road damage.",

    ("Water Infrastructure", "Roads"):
        "Water leakage may contribute to road deterioration.",

    ("Water Infrastructure", "Drainage"):
        "Water leakage may increase drainage load.",

    ("Roads", "Public Facilities"):
        "Road damage may affect access to public facilities.",
}

SEARCH_RADIUS_METERS = 300


def distance_meters(lat1, lon1, lat2, lon2):
    earth_radius = 6371000

    dlat = radians(lat2 - lat1)
    dlon = radians(lon2 - lon1)

    a = (
        sin(dlat / 2) ** 2
        + cos(radians(lat1))
        * cos(radians(lat2))
        * sin(dlon / 2) ** 2
    )

    a = max(0.0, min(1.0, a))

    return 2 * earth_radius * asin(sqrt(a))


def analyze_relationship(first, second):
    if first["id"] == second["id"]:
        return None

    distance = distance_meters(
        first["latitude"],
        first["longitude"],
        second["latitude"],
        second["longitude"],
    )

    if distance > SEARCH_RADIUS_METERS:
        return None

    pair = (first["category"], second["category"])
    reverse_pair = (second["category"], first["category"])

    if pair in RELATIONSHIP_RULES:
        source, target = first, second
        reasoning = RELATIONSHIP_RULES[pair]

    elif reverse_pair in RELATIONSHIP_RULES:
        source, target = second, first
        reasoning = RELATIONSHIP_RULES[reverse_pair]

    else:
        return None

    return {
        "source_complaint_id": source["id"],
        "target_complaint_id": target["id"],
        "relationship_type": "Possible Root Cause",
        "distance_meters": round(distance, 2),
        "reasoning": reasoning,
        "verification_status": "Pending",
        "requires_human_verification": True,
    }
