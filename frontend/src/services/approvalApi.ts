const API_URL =
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8002";

export interface ApprovalResult {
  id: number;
  status: "Resolved";
  resolved_at: string;
  updated_at: string;
}

export async function approveCloudComplaint(
  complaintId: number,
  token: string
): Promise<ApprovalResult> {
  const response = await fetch(
    `${API_URL}/api/complaints/${complaintId}/approve`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  if (!response.ok) {
    const error = await response.json().catch(() => null);

    throw new Error(
      error?.detail || `Approval failed: ${response.status}`
    );
  }

  return response.json();
}
