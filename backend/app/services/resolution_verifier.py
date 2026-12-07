def assess_resolution(complaint_id, complaints, relationships):

    incidents = {
        item["id"]: item for item in complaints
    }

    if complaint_id not in incidents:
        raise ValueError("Complaint not found")

    unresolved_dependencies = []

    for link in relationships:

        if link["target_complaint_id"] != complaint_id:
            continue

        source_id = link["source_complaint_id"]
        source = incidents.get(source_id)

        if source and source["status"] != "Resolved":
            unresolved_dependencies.append({
                "complaint_id": source_id,
                "category": source["category"],
                "status": source["status"],
                "reasoning": link["reasoning"],
            })

    if unresolved_dependencies:
        recommendation = "Further inspection recommended"
        reasoning = (
            "Potential upstream infrastructure issues "
            "remain unresolved."
        )
    else:
        recommendation = "Ready for manual verification"
        reasoning = (
            "No unresolved upstream dependencies "
            "were identified in the available records."
        )

    return {
        "engine": "CivicGraph AI",
        "complaint_id": complaint_id,
        "recommendation": recommendation,
        "reasoning": reasoning,
        "unresolved_dependencies": unresolved_dependencies,
        "requires_human_verification": True,
        "automatic_approval": False,
    }
