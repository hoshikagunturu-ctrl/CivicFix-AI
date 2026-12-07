export interface ResolutionStep {
  sequence: number;
  complaint_id: string;
  category: string;
  recommended_action: string;
}

export interface ResolutionPlan {
  engine?: string;
  status: string;
  reason?: string;
  total_steps?: number;
  steps: ResolutionStep[];
  requires_human_verification: boolean;
}

export interface CivicGraphIncident {
  id: string;
  category: string;
  latitude: number;
  longitude: number;
}

export interface CivicGraphRelationship {
  source_complaint_id: string;
  target_complaint_id: string;
  relationship_type: string;
  distance_meters: number;
  reasoning: string;
  verification_status: string;
  requires_human_verification: boolean;
}

export interface CivicGraphResult {
  resolution_plan?: ResolutionPlan;
  engine: string;
  mode: string;
  total_complaints: number;
  total_relationships: number;
  relationships: CivicGraphRelationship[];
  requires_human_verification: boolean;
}

const API_URL =
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8001";

export async function analyzeCivicGraph(
  complaints: CivicGraphIncident[]
): Promise<CivicGraphResult> {
  const response = await fetch(
    `${API_URL}/api/civicgraph/demo-analyze`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ complaints }),
    }
  );

  if (!response.ok) {
    throw new Error("CivicGraph analysis unavailable");
  }

  return response.json();
}

