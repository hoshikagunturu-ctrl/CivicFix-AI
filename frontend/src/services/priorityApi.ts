import type { RecurrenceIncident } from "./recurrenceApi";

export interface PriorityAssessment {
  complaint_id: string;
  engine: string;
  priority_score: number;
  recommended_priority: "Low" | "Medium" | "High" | "Critical";
  contributing_factors: {
    category: number;
    dependencies: number;
    recurrence: number;
    complaint_age: number;
  };
  verified_safety_risk: boolean;
  requires_human_verification: boolean;
}

export interface PriorityResult {
  engine: string;
  mode: string;
  total_assessed: number;
  priorities: PriorityAssessment[];
  requires_human_verification: boolean;
}

const API_URL =
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8001";

export async function analyzePriorities(
  complaints: RecurrenceIncident[]
): Promise<PriorityResult> {
  const response = await fetch(
    `${API_URL}/api/civicgraph/demo-priority`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ complaints }),
    }
  );

  if (!response.ok) {
    throw new Error("Priority assessment unavailable");
  }

  return response.json();
}

export async function fetchLivePriorities(
  token: string
): Promise<PriorityResult> {
  const response = await fetch(
    `${API_URL}/api/civicgraph/priorities`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  if (!response.ok) {
    throw new Error("Live priority assessment unavailable");
  }

  return response.json();
}
