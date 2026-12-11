import { classifyImage } from "../services/browserClassifier";
import { checkDuplicateImages } from "../services/duplicateApi";
import { generateImageFingerprint, type ImageFingerprint } from "../services/duplicateApi";
import type { EvidenceAssessment } from "../services/demoComplaintStore";
import { detectImageEvidence } from "../services/evidenceApi";
import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { X, BrainCircuit, ImagePlus, LoaderCircle } from "lucide-react";
import type { InfrastructureCategoryName } from "../data/civicfixData";

const CATEGORIES: InfrastructureCategoryName[] = [
  "Roads",
  "Waste",
  "Drainage",
  "Streetlights",
  "Water Infrastructure",
  "Public Facilities", "Unknown",
];

export interface ReportDraft {
  category: InfrastructureCategoryName;
  location: string;
  latitude: number;
  longitude: number;
  description: string;
  before_image?: string;
  before_evidence?: EvidenceAssessment;
  before_fingerprint?: ImageFingerprint;
}

interface ReportIssueModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (draft: ReportDraft) => void | Promise<void>;
  theme?: "dark" | "light";
  showDashboardShortcut?: boolean;
}

export function ReportIssueModal({
  open,
  onClose,
  onSubmit,
  theme = "dark",
  showDashboardShortcut = false,
}: ReportIssueModalProps) {
  const [category, setCategory] = useState<InfrastructureCategoryName>("Roads");
  const [location, setLocation] = useState("");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [coordinateError, setCoordinateError] = useState("");
  const [description, setDescription] = useState("");
  const [beforeImage, setBeforeImage] = useState<string>();
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  const [locating, setLocating] = useState(false);
  const [gpsMessage, setGpsMessage] = useState("");

  const detectLocation = () => {
    setGpsMessage("");
    setCoordinateError("");

    if (!navigator.geolocation) {
      setGpsMessage("GPS is not supported by this browser.");
      return;
    }

    setLocating(true);

    navigator.geolocation.getCurrentPosition(
      position => {
        setLatitude(position.coords.latitude.toFixed(6));
        setLongitude(position.coords.longitude.toFixed(6));

        setGpsMessage(
          `Location detected. Estimated accuracy: ${Math.round(position.coords.accuracy)} m`
        );

        setLocating(false);
      },
      error => {
        setGpsMessage(
          error.code === 1
            ? "Location permission denied. Enter coordinates manually."
            : "Unable to detect location. Please try again or enter coordinates manually."
        );

        setLocating(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0
      }
    );
  };
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting || analyzing || !description.trim()) return;
    setSubmitError("");

    const lat = Number(latitude);
    const lng = Number(longitude);

    if (
      !latitude.trim() ||
      !longitude.trim() ||
      !Number.isFinite(lat) ||
      !Number.isFinite(lng) ||
      lat < -90 || lat > 90 ||
      lng < -180 || lng > 180
    ) {
      setCoordinateError("Enter valid latitude and longitude.");
      return;
    }

    setCoordinateError("");
    setSubmitting(true);
    try {
    await onSubmit({
      category,
      location: location.trim() || `${lat}, ${lng}`,
      latitude: lat,
      longitude: lng,
      description: description.trim(),
      before_evidence: beforeImage ? beforeEvidence : undefined, before_fingerprint: beforeImage ? beforeFingerprint : undefined,
        before_image: beforeImage,
    });
    } catch {
      setSubmitError("Unable to save complaint. Please try again.");
      return;
    } finally {
      setSubmitting(false);
    }
    setLocation("");
    setLatitude("");
    setLongitude("");
    setCoordinateError("");
    setDescription("");
    setBeforeImage(undefined);
    setCategory("Roads");
  };

  const [analyzing, setAnalyzing] = useState(false);
  const [duplicateWarning, setDuplicateWarning] = useState("");
  const [beforeFingerprint, setBeforeFingerprint] = useState<ImageFingerprint | undefined>(undefined);
  const [beforeEvidence, setBeforeEvidence] = useState<EvidenceAssessment | undefined>(undefined);
  const [evidenceScore, setEvidenceScore] =
    useState<number | null>(null);
  const [evidenceError, setEvidenceError] =
    useState("");

  const [aiError, setAiError] = useState("");
  const [aiResult, setAiResult] = useState<{
    category: string;
    suggested_issue: string;
    suggested_department: string;
    classification_score: number;
  } | null>(null);

  const compressPhoto = async (file: File): Promise<string> => {
    const bitmap = await createImageBitmap(file);

    try {
      const scale = Math.min(
        1,
        640 / Math.max(bitmap.width, bitmap.height)
      );

      const canvas = document.createElement("canvas");

      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));

      const ctx = canvas.getContext("2d");

      if (!ctx) throw new Error("Image processing unavailable");

      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

      const image = canvas.toDataURL("image/jpeg", 0.65);

      if (image.length > 200000) {
        throw new Error("Compressed image too large");
      }

      return image;
    } finally {
      bitmap.close();
    }
  };
  const analyzeImage = async (file: File) => {
    setBeforeImage(undefined);
    setAiError("");
    setAiResult(null);
    setEvidenceScore(null);
    setBeforeEvidence(undefined);
    setBeforeFingerprint(undefined);
    setDuplicateWarning("");
    setEvidenceError("");

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setAiError("Please select a JPEG, PNG or WebP image.");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setAiError("Image must be smaller than 10 MB.");
      return;
    }

    setAnalyzing(true);
    const started = performance.now();

    try {
      setBeforeImage(await compressPhoto(file));
    } catch {
      setAiError("Unable to prepare photo. Please select another image.");
      setAnalyzing(false);
      return;
    }

    const fingerprintTask = async () => {
      try {
        const fingerprint = await generateImageFingerprint(file);
        setBeforeFingerprint(fingerprint);

        if (window.location.pathname === "/demo") {
          try {
            const reports = JSON.parse(
              localStorage.getItem("civicfix_demo_complaints_v1") || "[]"
            );

            const existingImages = reports
              .filter((report: any) => report.before_fingerprint)
              .map((report: any) => ({
                complaint_id: `CF-DEMO-${report.id}`,
                ...report.before_fingerprint
              }))
              .slice(-500);

            const result = await checkDuplicateImages(
              fingerprint,
              existingImages
            );

            if (result.duplicate_detected) {
              setDuplicateWarning(
                result.matches.some(m => m.exact_duplicate)
                  ? "Exact duplicate photo detected in existing reports."
                  : "A similar photo exists in previous reports."
              );
            }
          } catch {
            setDuplicateWarning("Duplicate checking unavailable.");
          }
        }
      } catch (error) {
        console.warn("Image fingerprint unavailable:", error);
      }
    };

    const aiTask = async () => {
      try {
        const result = await classifyImage(file);
        setAiResult(result);
        console.info("Classification completed:", performance.now() - started);
      } catch (error) {
        console.error("CivicFix AI classification error:", error);
        setAiError("AI analysis failed. Please report manually.");
      }

      try {
        const evidence = await detectImageEvidence(file);
        const artificial = evidence.predictions.find(
          item => item.label === "artificial"
        );

        setEvidenceScore(artificial?.score ?? null);

        setBeforeEvidence({
          ai_generated_score: artificial?.score ?? null,
          assessed_at: new Date().toISOString(),
          model: evidence.model,
          authenticity_status: "Not verified",
          requires_manual_review: true
        });
      } catch {
        setEvidenceError("Evidence assessment unavailable.");
      }
    };

    try {
      await Promise.allSettled([aiTask(), fingerprintTask()]);
    } finally {
      setAnalyzing(false);
      console.info("Total analysis time:", performance.now() - started);
    }
  };

  const isDark = theme === "dark";

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="report-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className={`fixed inset-0 ${
              isDark ? "bg-midnight-navy/75 backdrop-blur-sm" : "bg-light-scrim/40"
            }`}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.22, ease: [0.2, 0, 0, 1] }}
            className={`relative z-10 w-full max-w-lg max-h-[94dvh] sm:max-h-[90vh] overflow-y-auto border p-3 sm:p-6 flex flex-col gap-3 sm:gap-gutter-md ${
              isDark
                ? "bg-dark-surface border-dark-outline-variant rounded-lg shadow-xl"
                : "bg-light-surface border-light-outline-variant rounded-md shadow-md"
            }`}
          >
            <header className="flex items-center justify-between gap-2">
              <div>
                <h2
                  id="report-modal-title"
                  className={`font-display text-title-lg ${
                    isDark ? "text-off-white" : "text-light-on-surface"
                  }`}
                >
                  Report an Infrastructure Issue
                </h2>
                <p
                  className={`font-body text-body-sm ${
                    isDark
                      ? "text-dark-on-surface-variant"
                      : "text-light-on-surface-variant"
                  }`}
                >
                  {isDark
                    ? "Submit a simulated demo report or continue in the Citizen Dashboard."
                    : "CivicGraph AI will check for nearby root-cause clusters in demo mode."}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close report dialog"
                className={`inline-flex items-center justify-center w-9 h-9 rounded border transition-colors duration-state-change ${
                  isDark
                    ? "border-dark-outline-variant text-dark-on-surface-variant hover:text-off-white"
                    : "border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container-low"
                }`}
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </header>

            <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:gap-gutter-md">
              <div className="rounded-lg border border-teal-accent/40 p-2.5 sm:p-4 flex flex-col gap-2 sm:gap-3">
                <div className="sm:hidden flex flex-col gap-2">
  <span className="flex items-center gap-2 font-semibold text-sm text-teal-accent">
    <ImagePlus className="w-4 h-4" />
    Upload Infrastructure Photograph
  </span>

  <div className="grid grid-cols-2 gap-2">
    <label className="relative flex items-center justify-center min-h-11 rounded-lg border border-teal-accent bg-teal-accent/10 text-sm font-semibold text-teal-accent cursor-pointer focus-within:ring-2 focus-within:ring-teal-accent">
      Gallery
      <input
        aria-label="Choose photograph from gallery"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        disabled={analyzing}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        onChange={e => {
          const file = e.target.files?.[0];
          if (file) void analyzeImage(file);
          e.target.value = "";
        }}
      />
    </label>

    <label className="relative flex items-center justify-center min-h-11 rounded-lg border border-teal-accent bg-teal-accent/10 text-sm font-semibold text-teal-accent cursor-pointer focus-within:ring-2 focus-within:ring-teal-accent">
      Camera
      <input
        aria-label="Capture live photograph"
        type="file"
        accept="image/*"
        capture="environment"
        disabled={analyzing || submitting}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        onChange={e => {
          const file = e.target.files?.[0];
          if (file) void analyzeImage(file);
          e.target.value = "";
        }}
      />
    </label>
  </div>

  <p className="text-xs opacity-70">
    Optional - JPEG, PNG, WebP - Maximum 10 MB
  </p>
</div>
<div className="hidden sm:flex flex-col gap-3">
<label className="flex flex-col gap-2">
                  <span className="flex items-center gap-2 font-label text-label-md text-teal-accent">
                    <ImagePlus className="w-5 h-5" />
                    Upload Infrastructure Photograph
                  </span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    disabled={analyzing}
                    className="w-full text-sm"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) void analyzeImage(file);
                      e.target.value = "";
                    }}
                  />
                  <span className="text-xs opacity-70">
                    Optional - JPEG, PNG, WebP - Maximum 10 MB
                  </span>
                </label>

                <label className="block rounded-lg border border-teal-accent p-3 cursor-pointer">
  <span className="block text-sm font-semibold text-teal-accent mb-2">
    Capture Live Photo
  </span>

  <input
    type="file"
    accept="image/*"
    capture="environment"
    disabled={analyzing || submitting}
    className="w-full text-xs"
    onChange={e => {
      const file = e.target.files?.[0];
      if (file) void analyzeImage(file);
      e.target.value = "";
    }}
  />

  <p className="text-xs opacity-70 mt-2">
    Capture the infrastructure issue using your camera.
  </p>
</label>
</div>

{duplicateWarning && (
  <div role="status" className="rounded-lg border border-amber-400 bg-amber-50 p-3 text-amber-800">
    <p className="text-sm font-semibold">
      Duplicate Evidence Check
    </p>
    <p className="text-sm">{duplicateWarning}</p>
    <p className="text-xs mt-1">
      Manual review required. You may continue submitting.
    </p>
  </div>
)}
{beforeImage && (
  <div className="rounded-lg border p-3 space-y-2">
    <p className="text-sm font-semibold">
      AI Evidence Assessment
    </p>

    {evidenceScore !== null && (
      <>
        <p className="text-xs">
          AI-generated image score:
          {" "}{evidenceScore.toFixed(2)}%
        </p>

        <div className="h-2 rounded-full bg-gray-200 overflow-hidden">
          <div
            className={`h-full rounded-full ${
              evidenceScore >= 50
                ? "bg-red-500"
                : "bg-emerald-500"
            }`}
            style={{ width: `${evidenceScore}%` }}
          />
        </div>

        <p className={`text-xs font-semibold ${
          evidenceScore >= 50
            ? "text-red-500"
            : "text-emerald-600"
        }`}>
          {evidenceScore >= 50
            ? "Possible AI-generated evidence"
            : "Low AI-generated image score"}
        </p>
      </>
    )}

    {evidenceError && (
      <p className="text-xs text-amber-500">
        {evidenceError}
      </p>
    )}

    <p className="text-xs opacity-70">
      Authenticity not verified. Manual review required.
    </p>
  </div>
)}
{beforeImage && (
  <div className="space-y-2">
    <p className="text-xs font-semibold text-teal-accent">
      Before Repair - Photo Preview
    </p>

    <img
      src={beforeImage}
      alt="Uploaded infrastructure issue"
      className="w-full max-h-32 sm:max-h-48 object-contain rounded border"
    />

    <button
      type="button"
      disabled={analyzing || submitting}
      onClick={() => {
        setBeforeImage(undefined);
        setAiResult(null); setEvidenceScore(null); setBeforeEvidence(undefined);
    setBeforeFingerprint(undefined); setDuplicateWarning(""); setEvidenceError("");
      }}
      className="text-xs text-red-500"
    >
      Remove photo
    </button>
  </div>
)}
{analyzing && (
                  <div role="status" className="flex items-center gap-2 text-teal-accent">
                    <LoaderCircle className="w-5 h-5 animate-spin" />
                    AI is analyzing your photograph...
                  </div>
                )}

                {aiError && (
                  <p role="alert" className="text-sm text-red-500">{aiError}</p>
                )}

                {aiResult && (
                  <div className="rounded-lg bg-teal-accent/10 p-3 flex flex-col gap-2 text-sm">
                    <div className="flex items-center gap-2 font-semibold text-teal-accent">
                      <BrainCircuit className="w-5 h-5" />
                      AI Analysis Complete
                    </div>
                    <p>Category: {aiResult.category}</p>
                    <p>Suggested issue: {aiResult.suggested_issue}</p>
                    <p>Suggested department: {aiResult.suggested_department}</p>
                    <p>Relative score: {aiResult.classification_score}%</p>
                    {CATEGORIES.includes(aiResult.category as InfrastructureCategoryName) && (
                      <button
                        type="button"
                        className="rounded bg-teal-accent px-3 py-2 text-midnight-navy font-semibold"
                        onClick={() => {
                          setCategory(aiResult.category as InfrastructureCategoryName);
                          setDescription((previous) => previous.trim() || aiResult.suggested_issue);
                        }}
                      >
                        Apply AI Suggestions
                      </button>
                    )}
                    <p className="text-xs opacity-70">
                      Review all suggestions before submitting.
                    </p>
                  </div>
                )}
              </div>
              <label className="flex flex-col gap-1.5">
                <span
                  className={`font-label text-label-md ${
                    isDark ? "text-off-white" : "text-light-on-surface"
                  }`}
                >
                  {isDark ? "Infrastructure Category" : "Category"}
                </span>
                <select
                  value={category}
                  onChange={(e) =>
                    setCategory(e.target.value as InfrastructureCategoryName)
                  }
                  className={`rounded border font-body text-body-md py-2 px-3 focus:outline-none focus:ring-2 ${
                    isDark
                      ? "border-dark-outline-variant bg-midnight-navy text-off-white focus:ring-teal-accent focus:border-teal-accent"
                      : "border-light-outline-variant bg-light-surface text-light-on-surface focus:ring-light-secondary focus:border-light-secondary"
                  }`}
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat === "Unknown" ? "Unknown - Manual Review" : cat} value={cat === "Unknown" ? "Unknown - Manual Review" : cat}>
                      {cat === "Unknown" ? "Unknown - Manual Review" : cat}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1.5">
                <span
                  className={`font-label text-label-md ${
                    isDark ? "text-off-white" : "text-light-on-surface"
                  }`}
                >
                  {isDark ? "Location / Landmark" : "Location or Intersection"}
                </span>
                <input
                  type="text"
                  
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder={
                    isDark
                      ? "e.g. Indiranagar 100ft Rd / Elm Blvd"
                      : "e.g. Elm Blvd & 14th St"
                  }
                  className={`rounded border font-body text-body-md py-2 px-3 focus:outline-none focus:ring-2 ${
                    isDark
                      ? "border-dark-outline-variant bg-midnight-navy text-off-white placeholder:text-dark-outline focus:ring-teal-accent focus:border-teal-accent"
                      : "border-light-outline-variant bg-light-surface text-light-on-surface placeholder:text-light-outline focus:ring-light-secondary focus:border-light-secondary"
                  }`}
                />
              </label>

              <div className="rounded-lg border border-teal-accent/40 p-2.5 sm:p-4 flex flex-col gap-2 sm:gap-3">
  <p className="font-semibold text-teal-accent">
    Incident Coordinates
  </p>

    <button
    type="button"
    onClick={detectLocation}
    disabled={locating || submitting}
    className="w-full rounded-lg border border-teal-accent bg-teal-accent/10 px-4 py-3 font-semibold text-teal-accent hover:bg-teal-accent/20 disabled:opacity-50"
  >
    {locating ? "Detecting location..." : "Use Current Location (GPS)"}
  </button>

  {gpsMessage && (
    <p role="status" className="text-xs opacity-80">
      {gpsMessage}
    </p>
  )}
<div className="grid grid-cols-2 gap-2 sm:gap-3">
    <label className="flex flex-col gap-1">
      <span className="text-sm">Latitude</span>
      <input
        type="number"
        step="any"
        min={-90}
        max={90}
        required
        value={latitude}
        onChange={e => setLatitude(e.target.value)}
        placeholder="16.5062"
        className="w-full min-w-0 rounded border bg-transparent px-2 sm:px-3 py-2"
      />
    </label>

    <label className="flex flex-col gap-1">
      <span className="text-sm">Longitude</span>
      <input
        type="number"
        step="any"
        min={-180}
        max={180}
        required
        value={longitude}
        onChange={e => setLongitude(e.target.value)}
        placeholder="80.6480"
        className="w-full min-w-0 rounded border bg-transparent px-2 sm:px-3 py-2"
      />
    </label>
  </div>

  <p className="text-xs opacity-70">
    Enter the exact coordinates of the infrastructure issue.
  </p>

  {coordinateError && (
    <p role="alert" className="text-sm text-red-500">
      {coordinateError}
    </p>
  )}
</div>
<label className="flex flex-col gap-1.5">
                <span
                  className={`font-label text-label-md ${
                    isDark ? "text-off-white" : "text-light-on-surface"
                  }`}
                >
                  {isDark ? "Description" : "What are you observing?"}
                </span>
                <textarea
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={
                    isDark
                      ? "Describe what you observe..."
                      : "Briefly describe the issue..."
                  }
                  className={`rounded border font-body text-body-md py-2 px-3 focus:outline-none focus:ring-2 ${
                    isDark
                      ? "border-dark-outline-variant bg-midnight-navy text-off-white placeholder:text-dark-outline focus:ring-teal-accent focus:border-teal-accent"
                      : "border-light-outline-variant bg-light-surface text-light-on-surface placeholder:text-light-outline focus:ring-light-secondary focus:border-light-secondary"
                  }`}
                />
              </label>

              {submitError && (
                <p role="alert" className="text-sm text-red-500">
                  {submitError}
                </p>
              )}
              <footer
                className={`flex items-center gap-2 pt-2 border-t ${
                  isDark
                    ? "justify-between border-dark-outline-variant"
                    : "justify-end border-light-outline-variant"
                }`}
              >
                {showDashboardShortcut ? (
                  <Link
                    to="/dashboard"
                    onClick={onClose}
                    className="font-label text-label-md text-sky-blue hover:underline"
                  >
                    Open Full Dashboard
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-label text-label-md hover:bg-light-surface-container-low"
                  >
                    Cancel
                  </button>
                )}
                <button
                  type="submit" disabled={submitting || analyzing || locating}
                  className={`flex-1 sm:flex-none px-3 sm:px-5 py-2.5 sm:py-2 rounded font-label text-label-md transition-colors duration-state-change ${
                    isDark
                      ? "bg-teal-accent text-midnight-navy hover:bg-sky-blue"
                      : "bg-light-primary-container text-light-on-primary hover:bg-light-primary"
                  }`}
                >
                  {submitting ? "Saving complaint..." : isDark ? "Submit Demo Report" : "Submit Report"}
                </button>
              </footer>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}














