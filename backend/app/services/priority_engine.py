CATEGORY_WEIGHTS = {
    "Roads": 25,
    "Waste": 20,
    "Drainage": 30,
    "Streetlights": 20,
    "Water Infrastructure": 30,
    "Public Facilities": 20,
    "Unknown": 10,
}


def assess_priority(
    category,
    relationship_count=0,
    recurrence_count=0,
    age_days=0,
    verified_safety_risk=False,
):
    score = CATEGORY_WEIGHTS.get(category, 10)

    factors = {
        "category": score,
        "dependencies": min(max(relationship_count, 0) * 10, 25),
        "recurrence": min(max(recurrence_count, 0) * 15, 25),
        "complaint_age": min(max(age_days, 0) * 2, 20),
    }

    score = min(sum(factors.values()), 100)

    if verified_safety_risk:
        score = 100
        priority = "Critical"
    elif score >= 65:
        priority = "High"
    elif score >= 35:
        priority = "Medium"
    else:
        priority = "Low"

    return {
        "engine": "CivicGraph AI",
        "priority_score": round(score, 2),
        "recommended_priority": priority,
        "contributing_factors": factors,
        "verified_safety_risk": verified_safety_risk,
        "requires_human_verification": True,
    }
