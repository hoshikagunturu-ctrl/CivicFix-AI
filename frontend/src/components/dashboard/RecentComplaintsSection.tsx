import { fetchLivePriorities } from "../../services/priorityApi";
import { approveCloudComplaint } from "../../services/approvalApi";
import { useAuth } from "../../context/AuthContext";
import {
  uploadComplaintImage,
  fetchComplaintImages,
  fetchComplaintImageContent,
} from "../../services/complaintImageApi";


import { checkDuplicateImages } from "../../services/duplicateApi";
import { generateImageFingerprint, type ImageFingerprint } from "../../services/duplicateApi";
import type { EvidenceAssessment } from "../../services/demoComplaintStore";
import hydrantComparisonImg from "../../assets/images/complaint-hydrant-comparison.png";
import { detectImageEvidence } from "../../services/evidenceApi";
import { prepareRepairPhoto } from "../../services/repairPhoto";
import { updateDemoComplaint } from "../../services/demoComplaintStore";




import { analyzePriorities } from "../../services/priorityApi";
import type { PriorityAssessment } from "../../services/priorityApi";

import { analyzeRecurrences } from "../../services/recurrenceApi";
import type { RecurrenceMatch } from "../../services/recurrenceApi";

import type { ResolutionPlan } from "../../services/civicgraphApi";
import { useDemoComplaints } from "../../services/demoComplaintStore";
import { analyzeCivicGraph } from "../../services/civicgraphApi";
import type { CivicGraphRelationship } from "../../services/civicgraphApi";

import { useState, useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  Clock,
  Inbox,
  Sparkles,
} from "lucide-react";
import type {
  ComplaintItem,
  InfrastructureCategoryName,
} from "../../data/civicfixData";

interface RecentComplaintsSectionProps {
  complaints: ComplaintItem[];
  selectedCategory: InfrastructureCategoryName | null;
  onResetFilter: () => void;
}

function StatusBadge({ status }: { status: ComplaintItem["status"] }) {
  switch (status) {
    case "In Progress":
      return (
        <span
          role="status"
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-warning-container text-on-warning-container font-label text-label-md"
        >
          <Clock className="w-3.5 h-3.5" aria-hidden="true" />
          <span>In Progress</span>
        </span>
      );
    case "Urgent":
      return (
        <span
          role="status"
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-light-error-container text-light-on-error-container font-label text-label-md"
        >
          <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Urgent</span>
        </span>
      );
    case "Resolved":
      return (
        <span
          role="status"
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-md"
        >
          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Resolved</span>
        </span>
      );
    case "AI Triaging":
    default:
      return (
        <span
          role="status"
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-info-container text-on-info-container font-label text-label-md"
        >
          <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{status}</span>
        </span>
      );
  }
}

export function RecentComplaintsSection({
  complaints,
  selectedCategory,
  onResetFilter,
}: RecentComplaintsSectionProps) {
  const isGovernmentDemo =
    window.location.pathname === "/demo-government";

  const [cloudRepairPhotos, setCloudRepairPhotos] =
    useState<Record<string, string>>({});

  const [cloudPhotoErrors, setCloudPhotoErrors] =
    useState<Record<string, string>>({});

const { user, token } = useAuth();

  const isGovernmentLive =
    window.location.pathname === "/government" &&
    user?.role === "official" &&
    Boolean(token);

  useEffect(() => {
    setCloudRepairPhotos({});
    setCloudPhotoErrors({});

    if (!token) return;

    let cancelled = false;

    async function loadCloudPhotos() {
      for (const item of complaints) {
        if (!item.id.startsWith("CF-DB-")) continue;

        try {
          const id = Number(item.id.replace("CF-DB-", ""));
          const images = await fetchComplaintImages(id, token!);
          const after = images.find(image => image.image_type === "After");

          if (!after || cancelled) continue;

          const blob = await fetchComplaintImageContent(after.id, token!);

          const photo = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result));
            reader.onerror = reject;
            reader.readAsDataURL(blob);
          });

          if (!cancelled) {
            setCloudRepairPhotos(prev => ({
              ...prev,
              [item.id]: photo
            }));
          }
        } catch {
          if (!cancelled) {
            setCloudPhotoErrors(prev => ({
              ...prev,
              [item.id]: "Unable to retrieve repair photo."
            }));
          }
        }
      }
    }

    void loadCloudPhotos();

    return () => {
      cancelled = true;
    };
  }, [complaints, token]);

const [approvedIds, setApprovedIds] = useState<string[]>(() => {
    try {
      return JSON.parse(
        localStorage.getItem("civicfix_approved_ids") || "[]"
      );
    } catch {
      return [];
    }
  });

  useEffect(() => {
    function syncApprovals() {
      try {
        const saved = JSON.parse(
          localStorage.getItem("civicfix_approved_ids") || "[]"
        );

        setApprovedIds(Array.isArray(saved) ? saved : []);
      } catch {
        setApprovedIds([]);
      }
    }

    window.addEventListener("storage", syncApprovals);
    window.addEventListener("civicfix-approval", syncApprovals);

    syncApprovals();

    return () => {
      window.removeEventListener("storage", syncApprovals);
      window.removeEventListener("civicfix-approval", syncApprovals);
    };
  }, []);

const [cloudApprovedIds, setCloudApprovedIds] =
    useState<string[]>([]);

  const [approvingCloud, setApprovingCloud] =
    useState<string | null>(null);

  useEffect(() => {
    setCloudApprovedIds([]);
  }, [token]);

  async function approveComplaint(id: string) {
    if (id.startsWith("CF-DB-")) {
      if (!isGovernmentLive || !token || approvingCloud) return;

      if (!cloudRepairPhotos[id]) {
        window.alert("Upload After Repair photo before approval.");
        return;
      }

      if (!window.confirm("Confirm that repair work has been manually reviewed and approved?")) {
        return;
      }

      setApprovingCloud(id);

      try {
        await approveCloudComplaint(
          Number(id.replace("CF-DB-", "")),
          token
        );

        setCloudApprovedIds(prev => [...new Set([...prev, id])]);

      } catch (error) {
        window.alert(
          error instanceof Error
            ? error.message
            : "Unable to approve repair work."
        );
      } finally {
        setApprovingCloud(null);
      }

      return;
    }

  if (!isGovernmentDemo) return;
  if (!hasRepairPhoto(id)) return;

  try {
    const approvedAt = new Date().toISOString();

    const saved = JSON.parse(
      localStorage.getItem("civicfix_approved_ids") || "[]"
    );

    const next = [
      ...new Set([
        ...(Array.isArray(saved) ? saved : []),
        id
      ])
    ];

    localStorage.setItem(
      "civicfix_approved_ids",
      JSON.stringify(next)
    );

    const timestamps = JSON.parse(
      localStorage.getItem("civicfix_resolution_timestamps") || "{}"
    );

    timestamps[id] = approvedAt;

    localStorage.setItem(
      "civicfix_resolution_timestamps",
      JSON.stringify(timestamps)
    );

    if (id.startsWith("CF-DEMO-")) {
      updateDemoComplaint(
        Number(id.replace("CF-DEMO-", "")),
        {
          status: "Resolved",
          approved_at: approvedAt
        }
      );
    }

    setApprovedIds(next);

    window.dispatchEvent(
      new Event("civicfix-approval")
    );

  } catch (error) {
    console.error("Approval storage failed:", error);
    window.alert("Unable to save approval. Check browser storage.");
  }
}

const graphComplaints = useDemoComplaints();

  const [relationships, setRelationships] =
    useState<CivicGraphRelationship[]>([]);

  const [resolutionPlan, setResolutionPlan] =
    useState<ResolutionPlan | null>(null);

const [graphStatus, setGraphStatus] =
    useState("Waiting for reports");

  useEffect(() => {
    let cancelled = false;

    const incidents = graphComplaints
      .filter(c =>
        c.status !== "Resolved" &&
        c.status !== "Rejected" &&
        !approvedIds.includes(`CF-DEMO-${c.id}`)
      )
      .slice(0, 100)
      .map(c => ({
        id: `CF-DEMO-${c.id}`,
        category: c.category,
        latitude: c.latitude,
        longitude: c.longitude,
      }));

    setRelationships([]);
    setResolutionPlan(null);

    if (incidents.length < 2) {
      setGraphStatus("Not enough active reports to compare");
      return;
    }

    setGraphStatus("Analyzing nearby complaints...");

    analyzeCivicGraph(incidents)
      .then(result => {
        if (!cancelled) {
          setRelationships(result.relationships);
          setResolutionPlan(result.resolution_plan ?? null);
          setGraphStatus("Analysis complete");
        }
      })
      .catch(() => {
        if (!cancelled) {
          setGraphStatus("CivicGraph API unavailable");
        }
      });

    return () => {
      cancelled = true;
    };
  }, [graphComplaints, approvedIds]);

const [recurrences, setRecurrences] =
    useState<RecurrenceMatch[]>([]);

  const [recurrenceStatus, setRecurrenceStatus] =
    useState("Waiting for history");

  useEffect(() => {
    let cancelled = false;

    if (!["/demo", "/demo-government"].includes(window.location.pathname)) {
      return;
    }

    setRecurrences([]);

    let timestamps: Record<string, string> = {};

    try {
      timestamps = JSON.parse(
        localStorage.getItem("civicfix_resolution_timestamps") || "{}"
      );
    } catch {
      setRecurrenceStatus("Resolution history unavailable");
      return;
    }

    const incidents = graphComplaints
      .slice(0, 100)
      .map(c => {
        const id = `CF-DEMO-${c.id}`;

        return {
          id,
          category: c.category,
          latitude: c.latitude,
          longitude: c.longitude,
          status: approvedIds.includes(id)
            ? "Resolved"
            : c.status,
          created_at: c.created_at,
          resolved_at: timestamps[id] || null,
        };
      });

    if (!incidents.some(c =>
      c.status === "Resolved" && c.resolved_at
    )) {
      setRecurrenceStatus("No dated resolution history yet");
      return;
    }

    setRecurrenceStatus("Checking resolution history...");

    analyzeRecurrences(incidents)
      .then(result => {
        if (!cancelled) {
          setRecurrences(result.recurrences);
          setRecurrenceStatus("Recurrence analysis complete");
        }
      })
      .catch(() => {
        if (!cancelled) {
          setRecurrenceStatus("Recurrence API unavailable");
        }
      });

    return () => {
      cancelled = true;
    };
  }, [graphComplaints, approvedIds]);

const [priorities, setPriorities] =
    useState<PriorityAssessment[]>([]);

  const [priorityStatus, setPriorityStatus] =
    useState("Waiting for assessment");

  useEffect(() => {
    let cancelled = false;

    if (!["/demo", "/demo-government"].includes(window.location.pathname)) {
      return;
    }

    setPriorities([]);

    let timestamps: Record<string, string> = {};

    try {
      timestamps = JSON.parse(
        localStorage.getItem("civicfix_resolution_timestamps") || "{}"
      );
    } catch {
      setPriorityStatus("Resolution history unavailable");
      return;
    }

    const incidents = graphComplaints
      .slice(0, 100)
      .map(c => {
        const id = `CF-DEMO-${c.id}`;

        return {
          id,
          category: c.category,
          latitude: c.latitude,
          longitude: c.longitude,
          status: approvedIds.includes(id)
            ? "Resolved"
            : c.status,
          created_at: c.created_at,
          resolved_at: timestamps[id] || null,
        };
      });

    if (!incidents.length) {
      setPriorityStatus("No complaints to assess");
      return;
    }

    setPriorityStatus("Assessing priority...");

    analyzePriorities(incidents)
      .then(result => {
        if (!cancelled) {
          setPriorities(result.priorities);
          setPriorityStatus("Priority assessment complete");
        }
      })
      .catch(() => {
        if (!cancelled) {
          setPriorityStatus("Priority API unavailable");
        }
      });

    return () => {
      cancelled = true;
    };
  }, [graphComplaints, approvedIds]);

useEffect(() => {
  if (!token || !["/dashboard", "/government"].includes(window.location.pathname)) {
    return;
  }

  let cancelled = false;

  setPriorities([]);
  setPriorityStatus("Assessing priority...");

  fetchLivePriorities(token)
    .then(result => {
      if (!cancelled) {
        setPriorities(result.priorities);
        setPriorityStatus("Priority assessment complete");
      }
    })
    .catch(() => {
      if (!cancelled) {
        setPriorityStatus("Priority API unavailable");
      }
    });

  return () => {
    cancelled = true;
  };
}, [token, complaints]);

const [uploadingRepair, setUploadingRepair] = useState<string | null>(null);


const [repairEvidence, setRepairEvidence] = useState<
  Record<string, { score: number | null; error?: string }>
>({});


const isSampleComplaint = (id: string) =>
  ["CF-2048", "CF-2041", "CF-2035", "CF-2019"].includes(id);

const isDemoPage = ["/demo", "/demo-government"].includes(
  window.location.pathname
);

const [sampleRepairPhotos, setSampleRepairPhotos] =
  useState<Record<string, string>>(() => {
    try {
      return JSON.parse(
        localStorage.getItem("civicfix_sample_repair_photos") || "{}"
      );
    } catch {
      return {};
    }
  });

useEffect(() => {
  const syncPhotos = () => {
    try {
      setSampleRepairPhotos(JSON.parse(
        localStorage.getItem("civicfix_sample_repair_photos") || "{}"
      ));
    } catch {}
  };

  window.addEventListener("storage", syncPhotos);
  return () => window.removeEventListener("storage", syncPhotos);
}, []);

const hasRepairPhoto = (id: string) => Boolean(cloudRepairPhotos[id]) ||
  Boolean(sampleRepairPhotos[id]) ||
  graphComplaints.some(
    c => `CF-DEMO-${c.id}` === id && Boolean(c.after_image)
  );

const [contextMessages, setContextMessages] =
  useState<Record<string, string>>({});

const checkRepairContext = (id: string) => {
  const report = graphComplaints.find(
    c => `CF-DEMO-${c.id}` === id
  );

  if (!report) return;

  setContextMessages(previous => ({
    ...previous,
    [id]:
      `Registered location: ${report.location_name} | ` +
      `Latitude: ${report.latitude.toFixed(6)} | ` +
      `Longitude: ${report.longitude.toFixed(6)} | ` +
      `Registered at: ${new Date(report.created_at).toLocaleString()}`
  }));
};
const uploadRepairPhoto = async (id: string, file: File) => {

    if (id.startsWith("CF-DB-")) {
      if (!isGovernmentLive || !token) return;

      setUploadingRepair(id);

      try {
        const complaintId = Number(id.replace("CF-DB-", ""));
        const photo = await prepareRepairPhoto(file);
        const blob = await (await fetch(photo)).blob();

        await uploadComplaintImage(
          complaintId,
          "After",
          blob,
          token
        );

        setCloudRepairPhotos(prev => ({
          ...prev,
          [id]: photo
        }));

        setCloudPhotoErrors(prev => ({
          ...prev,
          [id]: ""
        }));

      } catch (error) {
        console.error("Cloud repair upload failed:", error);

        setCloudPhotoErrors(prev => ({
          ...prev,
          [id]: "Repair photo upload failed."
        }));

        window.alert("Unable to upload repair photo.");
      } finally {
        setUploadingRepair(null);
      }

      return;
    }

  if (!isGovernmentDemo || (!id.startsWith("CF-DEMO-") && !isSampleComplaint(id))) return;

  setUploadingRepair(id);

  try {
    const photo = await prepareRepairPhoto(file);

let repairFingerprint: ImageFingerprint | undefined;

try {
  repairFingerprint = await generateImageFingerprint(file);

const existingImages = graphComplaints.flatMap(report => {
  const reportId = `CF-DEMO-${report.id}`;

  return [
    ...(report.before_fingerprint
      ? [{
          complaint_id: `${reportId} - Before Repair`,
          ...report.before_fingerprint
        }]
      : []),

    ...(report.after_fingerprint && reportId !== id
      ? [{
          complaint_id: `${reportId} - After Repair`,
          ...report.after_fingerprint
        }]
      : [])
  ];
}).slice(-500);

const duplicateResult = await checkDuplicateImages(
  repairFingerprint,
  existingImages
);

if (duplicateResult.duplicate_detected) {
  const exact = duplicateResult.matches.some(
    match => match.exact_duplicate
  );

  window.alert(
    "Repair Duplicate Evidence Check\n\n" +
    (exact
      ? "Exact duplicate photo detected."
      : "Similar photo detected in existing reports.") +
    "\n\nManual verification required."
  );
}
} catch (error) {
  console.warn("Repair fingerprint unavailable:", error);
}
let savedAssessment: EvidenceAssessment | undefined;
    setRepairEvidence(prev => ({
      ...prev,
      [id]: { score: null }
    }));

    try {
      const evidence = await detectImageEvidence(file);

      const artificial = evidence.predictions.find(
        prediction => prediction.label === "artificial"
);

savedAssessment = {
  ai_generated_score: artificial?.score ?? null,
  assessed_at: new Date().toISOString(),
  model: evidence.model,
  authenticity_status: "Not verified",
  requires_manual_review: true
};

      setRepairEvidence(prev => ({
        ...prev,
        [id]: { score: artificial?.score ?? null }
      }));
    } catch {
      setRepairEvidence(prev => ({
        ...prev,
        [id]: {
          score: null,
          error: "Evidence assessment unavailable."
        }
      }));
    }


    if (isSampleComplaint(id)) {
  const next = {
    ...sampleRepairPhotos,
    [id]: photo
  };

  localStorage.setItem(
    "civicfix_sample_repair_photos",
    JSON.stringify(next)
  );

  setSampleRepairPhotos(next);

const sampleFingerprints = JSON.parse(
  localStorage.getItem("civicfix_sample_fingerprints") || "{}"
);

sampleFingerprints[id] = repairFingerprint ?? null;

localStorage.setItem(
  "civicfix_sample_fingerprints",
  JSON.stringify(sampleFingerprints)
);

const sampleAssessments = JSON.parse(
  localStorage.getItem("civicfix_sample_evidence") || "{}"
);

sampleAssessments[id] = savedAssessment ?? null;

localStorage.setItem(
  "civicfix_sample_evidence",
  JSON.stringify(sampleAssessments)
);
} else {
  updateDemoComplaint(
    Number(id.replace("CF-DEMO-", "")),
    { after_image: photo, after_evidence: savedAssessment, after_fingerprint: repairFingerprint }
  );
}
  } catch (error) {
    window.alert(
      error instanceof Error
        ? error.message
        : "Unable to prepare repair photo."
    );
  } finally {
    setUploadingRepair(null);
  }
};
const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  const visibleComplaints = selectedCategory
    ? complaints.filter((c) => c.category === selectedCategory)
    : complaints;

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section
      id="complaints"
      className="bg-light-surface border border-light-outline-variant rounded-md shadow-sm overflow-hidden scroll-mt-20"
    >
      <header className="px-5 py-4 border-b border-light-outline-variant flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="font-display text-title-lg text-light-on-surface">Recent Complaints</h2>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Includes photo evidence and expandable CivicGraph root-cause details.
          </p>
        </div>
        <span className="font-mono text-mono-sm text-light-outline">Demo Data</span>
      </header>

      {visibleComplaints.length === 0 ? (
        <div className="p-8 text-center flex flex-col items-center gap-2">
          <div className="w-10 h-10 rounded-full bg-light-surface-container text-light-outline flex items-center justify-center">
            <Inbox className="w-5 h-5" aria-hidden="true" />
          </div>
          <p className="font-display text-title-md text-light-on-surface">
            No recent personal reports in {selectedCategory}
          </p>
          <p className="font-body text-body-sm text-light-on-surface-variant max-w-sm">
            You haven&apos;t submitted a demo report in this domain yet, or all local tickets are
            archived.
          </p>
          <button
            type="button"
            onClick={onResetFilter}
            className="mt-2 font-label text-label-md text-light-secondary hover:underline"
          >
            Show all complaints
          </button>
        </div>
      ) : (
        <div className="divide-y divide-light-outline-variant">
          {visibleComplaints.map((item) => {
            const isExpanded = Boolean(expandedIds[item.id]);

          const approved =
              item.status === "Resolved" || (item.id.startsWith("CF-DB-") ? cloudApprovedIds.includes(item.id) : approvedIds.includes(item.id));

return (
              <article
                key={item.id}
                className="p-4 sm:px-5 flex flex-col gap-3 hover:bg-light-surface-container-low transition-colors duration-state-change"
              >
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    {item.thumbnail ? (
  <img
    src={item.thumbnail}
    alt={item.thumbnailAlt}
    className="w-12 h-12 rounded object-cover border border-light-outline-variant shrink-0"
  />
) : (
  <div className="w-12 h-12 rounded border border-light-outline-variant shrink-0 flex items-center justify-center bg-gray-100 text-gray-500 text-[10px] text-center">
    No photo
  </div>
)}
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-mono-sm text-light-secondary tabular-nums">
                          {item.id}
                        </span>
                        <h3 className="font-display text-title-md text-light-on-surface text-balance">
                          <span className={approved ? "line-through" : ""}>{item.title}</span>
                        </h3>
                      </div>
                      <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5 tabular-nums">
                        {item.meta}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-start sm:self-center shrink-0">
                    {!approved && (item.id.startsWith("CF-DEMO-") || item.id.startsWith("CF-DB-")) && (
  <div className="flex flex-col items-end gap-1 min-w-[85px]">
    {priorities
      .filter(result => result.complaint_id === item.id)
      .map(result => {
        const color =
          result.recommended_priority === "Critical"
            ? "#DC2626"
            : result.recommended_priority === "High"
            ? "#EA580C"
            : result.recommended_priority === "Medium"
            ? "#CA8A04"
            : "#16A34A";

        return (
          <div
            key={result.complaint_id}
            className="text-right"
            title="Advisory priority assessment"
          >
            <p
              className="text-[10px] font-bold uppercase whitespace-nowrap"
              style={{ color }}
            >
              {result.recommended_priority} Priority
            </p>

            <p
              className="text-xl font-bold tabular-nums"
              style={{ color }}
            >
              {Math.round(result.priority_score)}
              <span className="text-xs">/100</span>
            </p>

            <div className="w-full h-1.5 rounded-full bg-gray-200 overflow-hidden">
              <div
                className="h-full rounded-full"
                style={{
                  width: `${result.priority_score}%`,
                  backgroundColor: color
                }}
              />
            </div>
          </div>
        );
      })}

    {!priorities.some(result =>
      result.complaint_id === item.id
    ) && (
      <span className="text-[10px] text-gray-500">
        {priorityStatus === "Priority assessment complete"
          ? "Not assessed"
          : priorityStatus}
      </span>
    )}
  </div>
)}
{!approved && ["CF-2048", "CF-2041", "CF-2035"].includes(item.id) && (
  <div className="flex flex-col items-end gap-1 min-w-[85px]">

    <span
      className={`text-[10px] font-bold uppercase ${
        item.status === "Urgent"
          ? "text-red-600"
          : "text-amber-600"
      }`}
    >
      {item.status === "Urgent" ? "High Priority" : "Medium Priority"}
    </span>

    <span
      className={`text-xl font-bold tabular-nums ${
        item.status === "Urgent"
          ? "text-red-600"
          : "text-amber-600"
      }`}
    >
      {item.id === "CF-2035" ? 90 : item.id === "CF-2048" ? 60 : 50}
      <span className="text-xs">/100</span>
    </span>

    <div className="w-full h-1.5 rounded-full bg-gray-200 overflow-hidden">
      <div
        className={`h-full rounded-full ${
          item.status === "Urgent"
            ? "bg-red-600"
            : "bg-amber-500"
        }`}
        style={{
          width: item.id === "CF-2035"
            ? "90%"
            : item.id === "CF-2048"
            ? "60%"
            : "50%"
        }}
      />
    </div>

    <span className="text-[9px] text-gray-500">
      Demo Score
    </span>
  </div>
)}
<StatusBadge status={approved ? "Resolved" : item.status} />
                    <button
                      type="button"
                      onClick={() => toggleExpand(item.id)}
                      aria-expanded={isExpanded}
                      aria-label={`Toggle details for ${item.id}`}
                      className="inline-flex items-center justify-center w-8 h-8 rounded border border-light-outline-variant bg-light-surface text-light-on-surface-variant hover:text-light-on-surface transition-colors duration-state-change"
                    >
                      <ChevronDown
                        className={`w-4 h-4 transition-transform duration-state-change ${
                          isExpanded ? "rotate-180" : ""
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                </div>

                <AnimatePresence initial={false}>
                  {isExpanded && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="bg-light-surface-container-low border border-light-outline-variant rounded p-3.5 text-body-sm text-light-on-surface-variant">
                        <p>
                          <strong className="text-light-on-surface">{item.detailLabel}:</strong>{" "}
                          {item.detailText}
                        </p>
{item.id.startsWith("CF-DEMO-") && (
  <div className="mt-3 pt-3 border-t border-light-outline-variant space-y-2">
    <strong className="text-light-on-surface">
      CivicGraph AI Analysis
    </strong>

    <p className="text-xs">{graphStatus}</p>

    


    


    <div className="mt-3 border-t border-light-outline-variant pt-3 space-y-2">

      <strong>Recurrence Intelligence</strong>

      <p className="text-xs">{recurrenceStatus}</p>

      {recurrences
        .filter(match =>
          match.current_complaint_id === item.id
        )
        .map(match => (
          <div
            key={match.previous_complaint_id}
            className="rounded border border-amber-300 p-3 space-y-1"
          >
            <strong className="text-amber-700">
              Possible Recurring Issue
            </strong>

            <p>{match.reasoning}</p>

            <p>
              Previous complaint: {match.previous_complaint_id}
            </p>

            <p>Distance: {match.distance_meters} metres</p>

            <p>{match.recommended_action}</p>

            <p className="text-xs text-amber-700">
              Human verification required.
            </p>
          </div>
        ))}

      {recurrenceStatus === "Recurrence analysis complete" &&
        !recurrences.some(match =>
          match.current_complaint_id === item.id
        ) && (
          <p>No matching recurrence detected.</p>
        )}

    </div>


    {resolutionPlan?.steps
      .filter(step =>
        step.complaint_id === item.id &&
        relationships.some(link =>
          link.source_complaint_id === item.id ||
          link.target_complaint_id === item.id
        )
      )
      .map(step => (
        <div
          key={step.complaint_id}
          className="rounded border border-light-outline-variant p-3 space-y-1"
        >
          <strong>Recommended Resolution Plan</strong>
          <p>Proposed sequence: {step.sequence}</p>
          <p>{step.recommended_action}</p>
          <p className="text-xs text-amber-700">
            Subject to official inspection and approval.
          </p>
        </div>
      ))}


    {relationships
      .filter(link =>
        link.source_complaint_id === item.id ||
        link.target_complaint_id === item.id
      )
      .map(link => (
        <div
          key={`${link.source_complaint_id}-${link.target_complaint_id}`}
          className="rounded border border-light-outline-variant p-3"
        >
          <p>{link.reasoning}</p>

          <p className="mt-1 text-xs">
            Connected complaint: {
              link.source_complaint_id === item.id
                ? link.target_complaint_id
                : link.source_complaint_id
            }
          </p>

          <p className="text-xs">
            Distance: {link.distance_meters} metres
          </p>

          <p className="text-xs text-amber-700">
            Possible relationship - verification required
          </p>
        </div>
      ))}

    {graphStatus === "Analysis complete" &&
      !relationships.some(link =>
        link.source_complaint_id === item.id ||
        link.target_complaint_id === item.id
      ) && (
        <p>No matching nearby active complaints.</p>
      )}
  </div>
)}

                      {((isDemoPage && (item.id.startsWith("CF-DEMO-") || isSampleComplaint(item.id))) ||
  (Boolean(token) && item.id.startsWith("CF-DB-"))) && (
<div className="mt-4 pt-4 border-t border-light-outline-variant space-y-3">
<strong className="text-light-on-surface">
Repair Photo Evidence

    </strong>

    
{isGovernmentDemo && repairEvidence[item.id] && (
  <div className="rounded-lg border p-3 space-y-2">
    <p className="text-sm font-semibold">
      AI Repair Evidence Assessment
    </p>

    {repairEvidence[item.id].score !== null && (
      <>
        <p className="text-xs">
          AI-generated image score:
          {" "}{repairEvidence[item.id].score?.toFixed(2)}%
        </p>

        <div className="h-2 rounded-full bg-gray-200 overflow-hidden">
          <div
            className={`h-full rounded-full ${
              (repairEvidence[item.id].score ?? 0) >= 50
                ? "bg-red-500"
                : "bg-emerald-500"
            }`}
            style={{
              width: `${repairEvidence[item.id].score}%`
            }}
          />
        </div>

        <p className={`text-xs font-semibold ${
          (repairEvidence[item.id].score ?? 0) >= 50
            ? "text-red-500"
            : "text-emerald-600"
        }`}>
          {(repairEvidence[item.id].score ?? 0) >= 50
            ? "Possible AI-generated repair evidence"
            : "Low AI-generated image score"}
        </p>
      </>
    )}

    {repairEvidence[item.id].error && (
      <p className="text-xs text-amber-500">
        {repairEvidence[item.id].error}
      </p>
    )}

    <p className="text-xs opacity-70">
      Authenticity not verified. Manual review required.
    </p>
  </div>
)}
<div className="grid grid-cols-2 gap-3">
      {["Before Repair", "After Repair"].map((label, index) => {
        const report = graphComplaints.find(
          c => `CF-DEMO-${c.id}` === item.id
        );

        let sampleAssessment: EvidenceAssessment | undefined;

try {
  sampleAssessment = JSON.parse(
    localStorage.getItem("civicfix_sample_evidence") || "{}"
  )[item.id];
} catch {}

const storedAssessment = index === 0
  ? report?.before_evidence
  : (report?.after_evidence || sampleAssessment);

const photo = item.id.startsWith("CF-DB-")
  ? (index === 0
      ? item.thumbnail
      : cloudRepairPhotos[item.id])
  : (index === 0
      ? (report?.before_image || (isSampleComplaint(item.id) ? item.thumbnail : undefined))
      : (report?.after_image || sampleRepairPhotos[item.id]));

        return (
          <div key={label} className="space-y-2">
            <p className="text-xs font-semibold">
              {label}
            </p>

            {storedAssessment && (
  <div className="rounded-lg border p-2 space-y-1">
    <p className="text-xs font-semibold">
      AI Evidence Assessment
    </p>

    <p className={`text-sm font-bold ${
      storedAssessment.ai_generated_score === null
        ? "text-gray-500"
        : storedAssessment.ai_generated_score >= 50
          ? "text-red-500"
          : "text-emerald-600"
    }`}>
      {storedAssessment.ai_generated_score === null
        ? "Score unavailable"
        : `${storedAssessment.ai_generated_score.toFixed(2)}% AI-generated score`}
    </p>

    <p className="text-xs opacity-70">
      Assessed: {new Date(
        storedAssessment.assessed_at
      ).toLocaleString()}
    </p>

    <p className="text-xs opacity-70">
      Authenticity not verified. Manual review required.
    </p>
  </div>
)}
{index === 1 && isGovernmentDemo &&
 item.id.startsWith("CF-DEMO-") && (
  <div className="space-y-2">
    <button
      type="button"
      onClick={() => checkRepairContext(item.id)}
      className="rounded-lg border px-3 py-2 text-xs font-semibold"
    >
      View Registered Location & Time
    </button>

    {contextMessages[item.id] && (
      <p role="status" className="text-xs">
        {contextMessages[item.id]}
      </p>
    )}
  </div>
)}

{item.id === "CF-2019" ? (
  <div className="space-y-1">
    <div
      role="img"
      aria-label={label + " simulated hydrant image"}
      className="w-full rounded-lg"
      style={{
        aspectRatio: "1 / 1",
        backgroundImage: `url(${hydrantComparisonImg})`,
        backgroundSize: "200% 100%",
        backgroundPosition: index === 0 ? "left center" : "right center",
        backgroundRepeat: "no-repeat"
      }}
    />
    <p className="text-xs opacity-70">
      AI-generated demo illustration
    </p>
  </div>
) : photo ? (
              <img
                src={photo}
                alt={label}
                className="w-full h-32 object-contain rounded border bg-gray-100"
              />
            ) : (
              <div className="h-32 rounded border border-dashed flex items-center justify-center text-xs text-gray-500">
                {item.id.startsWith("CF-DB-") && index === 1 && cloudPhotoErrors[item.id] ? cloudPhotoErrors[item.id] : "No photo uploaded"}
              </div>
            )}
          </div>
        );
      })}
    </div>

    {((isGovernmentDemo && (item.id.startsWith("CF-DEMO-") || isSampleComplaint(item.id))) ||
  (isGovernmentLive && item.id.startsWith("CF-DB-"))) && !approved && (
  <label className="block rounded border border-blue-500 p-3 cursor-pointer">
    <span className="block text-sm font-semibold text-blue-600 mb-2">
      Capture Live Repair Photo
    </span>

    <input
      type="file"
      accept="image/*"
      capture="environment"
      disabled={uploadingRepair !== null}
      className="w-full text-xs"
      onChange={e => {
        const file = e.target.files?.[0];
        if (file) void uploadRepairPhoto(item.id, file);
        e.target.value = "";
      }}
    />
  </label>
)}
{((isGovernmentDemo && (item.id.startsWith("CF-DEMO-") || isSampleComplaint(item.id))) ||
  (isGovernmentLive && item.id.startsWith("CF-DB-"))) && !approved && (
      <label className="block rounded border border-emerald-500 p-3 cursor-pointer">
        <span className="block text-sm font-semibold text-emerald-600 mb-2">
          {uploadingRepair === item.id
            ? "Processing photo..."
            : "Upload After Repair Photo"}
        </span>

        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          disabled={uploadingRepair !== null}
          className="w-full text-xs"
          onChange={e => {
            const file = e.target.files?.[0];
            if (file) void uploadRepairPhoto(item.id, file);
            e.target.value = "";
          }}
        />
      </label>
    )}
  </div>
)}

<div className="mt-4 pt-4 border-t border-light-outline-variant space-y-3">
  <p>
    <strong>Complaint Registration ID:</strong> {item.id}
  </p>

  {approved ? (
    <p className="text-emerald-700 font-semibold flex items-center gap-2">
      <CheckCircle2 className="w-4 h-4" />
      Repaired &amp; Approved
    </p>
  ) : ((isGovernmentDemo && !item.id.startsWith("CF-DB-")) || (isGovernmentLive && item.id.startsWith("CF-DB-"))) ? (<button
      type="button"
      disabled={
  uploadingRepair !== null ||
  !hasRepairPhoto(item.id)
}
title={
  hasRepairPhoto(item.id)
    ? "Review repair evidence and approve"
    : "Upload After Repair photo first"
}
onClick={() => {
  if (uploadingRepair !== null) return;

  if (!hasRepairPhoto(item.id)) {
    window.alert("Upload After Repair photo before approval.");
    return;
  }

  void approveComplaint(item.id);
}}
      className="px-4 py-2 rounded bg-emerald-600 text-white font-semibold hover:bg-emerald-700 disabled:bg-gray-300 disabled:text-gray-500 disabled:cursor-not-allowed"
    >
      {approvingCloud === item.id ? "Approving..." : "Approve Work"}
    </button>
  ) : (
    <p>Awaiting approval</p>
  )}
</div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}





































