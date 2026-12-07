const API_URL =
  import.meta.env.VITE_API_URL ||
  "http://127.0.0.1:8002";

export interface EvidenceContext {
  complaint_lat: number;
  complaint_lon: number;
  evidence_lat: number;
  evidence_lon: number;
  complaint_time: string;
  evidence_time: string;
}

export interface ContextVerificationResult {
  location: {
    distance_meters: number;
    location_consistent: boolean;
    requires_manual_review: boolean;
  };

  timestamp: {
    timestamp_consistent: boolean;
    requires_manual_review: boolean;
  };

  authenticity_status: string;
  requires_manual_review: boolean;
}

export async function verifyEvidenceContext(
  context: EvidenceContext
): Promise<ContextVerificationResult> {

  const response = await fetch(
    `${API_URL}/api/evidence/verify-context`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(context)
    }
  );

  if (!response.ok) {
    throw new Error("Evidence context verification failed.");
  }

  return response.json();
}
