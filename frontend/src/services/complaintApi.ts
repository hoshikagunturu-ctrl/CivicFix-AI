import type { ReportDraft } from "../components/ReportIssueModal";

const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8001";

export interface StoredComplaint {
  id: number;
  category: string;
  title: string;
  description: string;
  location_name: string;
  latitude: number;
  longitude: number;
  status: string;
  priority: string;
  department?: string;
  created_at: string;
  updated_at?: string;
}

export async function createComplaint(
  draft: ReportDraft,
  token: string
): Promise<StoredComplaint> {
  const response = await fetch(`${API_URL}/api/complaints`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      category: draft.category,
      description: draft.description,
      location: draft.location,
      latitude: draft.latitude,
      longitude: draft.longitude,
    }),
  });

  if (response.status === 401) {
    throw new Error("Session expired. Please sign in again.");
  }

  if (!response.ok) {
    throw new Error(`Complaint submission failed: ${response.status}`);
  }

  return response.json();
}

export async function fetchComplaints(
  token: string
): Promise<StoredComplaint[]> {
  const response = await fetch(`${API_URL}/api/complaints`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (response.status === 401) {
    throw new Error("Session expired. Please sign in again.");
  }

  if (!response.ok) {
    throw new Error(`Complaint retrieval failed: ${response.status}`);
  }

  return response.json();
}
