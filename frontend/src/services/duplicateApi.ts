const API_URL =
  import.meta.env.VITE_API_URL ||
  "http://127.0.0.1:8002";

export interface ImageFingerprint {
  sha256: string;
  perceptual_hash: string;
}

export interface StoredImageHash extends ImageFingerprint {
  complaint_id: string;
}

export interface DuplicateMatch {
  complaint_id: string;
  match_type: "Exact Duplicate" | "Possible Duplicate";
  exact_duplicate: boolean;
}

export interface DuplicateCheckResult {
  engine: string;
  total_checked: number;
  duplicate_detected: boolean;
  total_matches: number;
  matches: DuplicateMatch[];
  requires_manual_review: boolean;
}

export async function generateImageFingerprint(
  file: File
): Promise<ImageFingerprint> {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(
    `${API_URL}/api/evidence/analyze`,
    {
      method: "POST",
      body: formData
    }
  );

  if (!response.ok) {
    throw new Error("Image fingerprint analysis failed.");
  }

  const result = await response.json();

  return {
    sha256: result.evidence.sha256,
    perceptual_hash: result.evidence.perceptual_hash
  };
}

export async function checkDuplicateImages(
  fingerprint: ImageFingerprint,
  existingImages: StoredImageHash[]
): Promise<DuplicateCheckResult> {
  const response = await fetch(
    `${API_URL}/api/evidence/check-duplicates`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        ...fingerprint,
        existing_images: existingImages
      })
    }
  );

  if (!response.ok) {
    throw new Error("Duplicate image checking failed.");
  }

  return response.json();
}
