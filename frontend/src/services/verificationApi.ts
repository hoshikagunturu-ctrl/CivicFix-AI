import type { RecurrenceIncident } from "./recurrenceApi";

export interface UnresolvedDependency {
  complaint_id: string;
  category: string;
  status: string;
  reasoning: string;
}

export interface VerificationAssessment {
  engine: string;
  complaint_id: string;
  recommendation: string;
  reasoning: string;
  unresolved_dependencies: UnresolvedDependency[];
  requires_human_verification: boolean;
  automatic_approval: boolean;
}

export interface VerificationResult {
  engine: string;
  mode: string;
  total_assessed: number;
  assessments: VerificationAssessment[];
  requires_human_verification: boolean;
  automatic_approval: boolean;
}

const API_URL =
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8001";

export async function analyzeVerification(
  complaints: RecurrenceIncident[]
): Promise<VerificationResult> {
  const response = await fetch(
    `${API_URL}/api/civicgraph/demo-verification`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ complaints }),
    }
  );

  if (!response.ok) {
    throw new Error("Resolution verification unavailable");
  }

  return response.json();
}
