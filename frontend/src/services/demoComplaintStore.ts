import type { ImageFingerprint } from "./duplicateApi";
import { useSyncExternalStore } from "react";
import type { StoredComplaint } from "./complaintApi";

export interface EvidenceAssessment {
  ai_generated_score: number | null;
  assessed_at: string;
  model: string;
  authenticity_status: "Not verified";
  requires_manual_review: boolean;
}

export interface DemoComplaint extends StoredComplaint {
  before_evidence?: EvidenceAssessment;
  before_fingerprint?: ImageFingerprint;
  after_evidence?: EvidenceAssessment;
  after_fingerprint?: ImageFingerprint;
  resolution_notes?: string;
  before_image?: string;
  after_image?: string;
  approved_at?: string;
  assigned_department?: string;
  assigned_employee?: string;
  assigned_at?: string;
  due_date?: string;
  assignment_instructions?: string;
}

const STORAGE_KEY = "civicfix_demo_complaints_v1";

function loadComplaints(): DemoComplaint[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    const parsed = saved ? JSON.parse(saved) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

let complaints: DemoComplaint[] = loadComplaints();

function persistComplaints() {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(complaints)
    );
  } catch (error) {
    console.error("Storage error:", error);
    window.alert("Unable to save demo data in browser storage.");
  }
}

const listeners = new Set<() => void>();

function notify() {
  listeners.forEach(listener => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot() {
  return complaints;
}

export function useDemoComplaints() {
  return useSyncExternalStore(subscribe, getSnapshot);
}

export function addDemoComplaint(complaint: DemoComplaint) {
  complaints = [
    complaint,
    ...complaints.filter(item => item.id !== complaint.id),
  ];

  persistComplaints();
  notify();
}

export function updateDemoComplaint(
  id: number,
  updates: Partial<Pick<
    DemoComplaint,
    "status" | "priority" | "resolution_notes" |
    "after_image" | "approved_at" | "before_evidence" | "after_evidence" | "before_fingerprint" | "after_fingerprint" |
    "assigned_department" | "assigned_employee" |
    "assigned_at" | "due_date" | "assignment_instructions"
  >>
) {
  complaints = complaints.map(item =>
    item.id === id
      ? {
          ...item,
          ...updates,
          updated_at: new Date().toISOString(),
        }
      : item
  );

  persistComplaints();
  notify();
}


window.addEventListener("storage", event => {
  if (event.key === STORAGE_KEY || event.key === null) {
    complaints = loadComplaints();
    notify();
  }
});



