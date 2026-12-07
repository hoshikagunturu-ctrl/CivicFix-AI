import type { CivicGraphIncident } from "./civicgraphApi";

export interface RecurrenceIncident extends CivicGraphIncident {
  status: string;
  created_at: string;
  resolved_at: string | null;
}

export interface RecurrenceMatch {
  current_complaint_id: string;
  previous_complaint_id: string;
  relationship_type: string;
  category: string;
  distance_meters: number;
  reasoning: string;
  recommended_action: string;
  verification_status: string;
  requires_human_verification: boolean;
}

export interface RecurrenceResult {
  engine: string;
  mode: string;
  total_active_complaints: number;
  total_historical_complaints: number;
  total_recurrences: number;
  recurrences: RecurrenceMatch[];
  requires_human_verification: boolean;
}

const API_URL =
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8001";

export async function analyzeRecurrences(
  complaints: RecurrenceIncident[]
): Promise<RecurrenceResult> {
  const response = await fetch(
    `${API_URL}/api/civicgraph/demo-recurrence`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ complaints }),
    }
  );

  if (!response.ok) {
    throw new Error("Recurrence analysis unavailable");
  }

  return response.json();
}
