from graphlib import TopologicalSorter, CycleError

RECOMMENDED_ACTIONS = {
    "Waste": "Inspect and remove accumulated waste.",
    "Drainage": "Inspect drainage and address confirmed blockages.",
    "Roads": "Assess road damage and schedule appropriate repairs.",
    "Streetlights": "Request inspection by electrical maintenance.",
    "Water Infrastructure": "Inspect water infrastructure for faults.",
    "Public Facilities": "Inspect affected public facilities.",
    "Unknown": "Request manual inspection.",
}


def generate_resolution_plan(complaints, relationships):
    sorter = TopologicalSorter()

    incidents = {
        item["id"]: item for item in complaints
    }

    for complaint_id in incidents:
        sorter.add(complaint_id)

    for relationship in relationships:
        source = relationship["source_complaint_id"]
        target = relationship["target_complaint_id"]

        if source in incidents and target in incidents:
            sorter.add(target, source)

    try:
        ordered_ids = list(sorter.static_order())
    except CycleError:
        return {
            "status": "Manual review required",
            "reason": "Circular dependency detected.",
            "steps": [],
            "requires_human_verification": True,
        }

    steps = []

    for position, complaint_id in enumerate(ordered_ids, 1):
        complaint = incidents[complaint_id]
        category = complaint["category"]

        steps.append({
            "sequence": position,
            "complaint_id": complaint_id,
            "category": category,
            "recommended_action": RECOMMENDED_ACTIONS.get(
                category,
                "Request manual inspection."
            ),
        })

    return {
        "engine": "CivicGraph AI",
        "status": "Proposed resolution plan",
        "total_steps": len(steps),
        "steps": steps,
        "requires_human_verification": True,
    }
