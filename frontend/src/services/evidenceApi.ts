const API_URL =
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8002";

export interface EvidencePrediction {
  label: string;
  score: number;
}

export interface EvidenceDetectionResult {
  engine: string;
  model: string;
  predictions: EvidencePrediction[];
  authenticity_status: string;
  requires_manual_review: boolean;
}

export async function detectImageEvidence(
  file: File
): Promise<EvidenceDetectionResult> {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(
    `${API_URL}/api/evidence/detect-ai`,
    {
      method: "POST",
      body: formData,
    }
  );

  if (!response.ok) {
    throw new Error("Evidence analysis unavailable.");
  }

  return response.json();
}
