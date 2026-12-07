const API_URL =
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8002";

export interface ComplaintImage {
  id: number;
  complaint_id: number;
  image_type: "Before" | "After" | "Additional";
  verification_status: string;
  uploaded_at: string;
}

export async function uploadComplaintImage(
  complaintId: number,
  imageType: "Before" | "After",
  file: Blob,
  token: string
): Promise<ComplaintImage> {
  const formData = new FormData();
  formData.append("file", file, "complaint.jpg");

  const response = await fetch(
    `${API_URL}/api/complaint-images/${complaintId}/${imageType}`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    }
  );

  if (!response.ok) {
    throw new Error(`Image upload failed: ${response.status}`);
  }

  return response.json();
}

export async function fetchComplaintImages(
  complaintId: number,
  token: string
): Promise<ComplaintImage[]> {
  const response = await fetch(
    `${API_URL}/api/complaint-images/${complaintId}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  if (!response.ok) {
    throw new Error(`Image listing failed: ${response.status}`);
  }

  return response.json();
}

export async function fetchComplaintImageContent(
  imageId: number,
  token: string
): Promise<Blob> {
  const response = await fetch(
    `${API_URL}/api/complaint-images/${imageId}/content`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  if (!response.ok) {
    throw new Error(`Image download failed: ${response.status}`);
  }

  return response.blob();
}
