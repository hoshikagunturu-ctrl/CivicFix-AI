import { uploadComplaintImage, fetchComplaintImages, fetchComplaintImageContent } from "../services/complaintImageApi";
import { useDemoComplaints, addDemoComplaint } from "../services/demoComplaintStore";
import { useAuth } from "../context/AuthContext";
import { toComplaintItem, toGeoPin } from "../services/complaintMapper";
import { createComplaint, fetchComplaints, type StoredComplaint } from "../services/complaintApi";
import { CITIES, DEFAULT_CITY } from "../data/cityConfig";
import { useEffect, useRef, useState } from "react";
import { useLocation, useSearchParams, useNavigate } from "react-router-dom";
import { PlusCircle, ShieldCheck } from "lucide-react";
import { DashboardSidebar } from "../components/dashboard/DashboardSidebar";
import { KpiAnalyticsSection } from "../components/dashboard/KpiAnalyticsSection";
import { DashboardCategoriesSection } from "../components/dashboard/DashboardCategoriesSection";
import { InfrastructureMapSection, type GeoPin } from "../components/dashboard/InfrastructureMapSection";
import { RecentComplaintsSection } from "../components/dashboard/RecentComplaintsSection";
import { CivicGraphAssistantPanel } from "../components/dashboard/CivicGraphAssistantPanel";
import { ReportIssueModal, type ReportDraft } from "../components/ReportIssueModal";
import {
  DEMO_COMPLAINTS,
  INFRASTRUCTURE_CATEGORIES,
  type ComplaintItem,
  type InfrastructureCategoryName,
} from "../data/civicfixData";

interface DashboardLocationState {
  submittedDraft?: ReportDraft;
}

function isValidCategory(value: string | null): value is InfrastructureCategoryName {
  return INFRASTRUCTURE_CATEGORIES.some((c) => c.name === value);
}

export function CitizenDashboardPage({ demo = false }: { demo?: boolean }) {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();
  const sharedComplaints = useDemoComplaints();
  const [city, setCity] = useState(DEFAULT_CITY);
  const [livePins, setLivePins] = useState<GeoPin[]>([]);
  const [latestPin, setLatestPin] = useState<GeoPin | null>(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const governmentDemo = demo && location.pathname === "/demo-government";
  const isGovernment = governmentDemo || (!demo && user?.role === "official");
  const locationState = location.state as DashboardLocationState | null;

  const initialCatParam = searchParams.get("category");
  const [selectedCategory, setSelectedCategory] =
    useState<InfrastructureCategoryName | null>(
      isValidCategory(initialCatParam) ? initialCatParam : null
    );
  const [complaints, setComplaints] = useState<ComplaintItem[]>(DEMO_COMPLAINTS);
  const [activeSection, setActiveSection] = useState<string>("dashboard");
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [assistantInsight, setAssistantInsight] = useState<string | null>(null);

  useEffect(() => {
    if (demo || !token) return;
    let cancelled = false;

    fetchComplaints(token)
      .then(async (rows: StoredComplaint[]) => {
        if (cancelled) return;

        const cloudItems = await Promise.all(
          rows.map(async row => {
            const item = toComplaintItem(row);

            try {
              const images = await fetchComplaintImages(row.id, token);

              const before = images.find(
                image => image.image_type === "Before"
              );

              if (before) {
                const blob = await fetchComplaintImageContent(
                  before.id,
                  token
                );

                item.thumbnail = await new Promise<string>(
                  (resolve, reject) => {
                    const reader = new FileReader();
                    reader.onload = () => resolve(String(reader.result));
                    reader.onerror = reject;
                    reader.readAsDataURL(blob);
                  }
                );

                item.thumbnailAlt = "Before repair photograph";
              }
            } catch (error) {
              console.error("Cloud photo retrieval failed:", error);
            }

            return item;
          })
        );

        if (cancelled) return;

        setComplaints([...cloudItems, ...DEMO_COMPLAINTS]);

        setLivePins(previous => [
          ...previous,
          ...rows.map(toGeoPin).filter(
            pin => !previous.some(p => p.id === pin.id)
          ),
        ]);
      })
      .catch(() => {
        if (!cancelled) {
          setAssistantInsight(
            "Unable to load saved complaints. Check the backend connection."
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, [demo, token]);

  useEffect(() => {
    document.title = "CivicFix AI — Citizen Dashboard";
  }, []);

  useEffect(() => {
    const param = searchParams.get("category");
    if (isValidCategory(param)) {
      setSelectedCategory(param);
    } else if (!param) {
      setSelectedCategory(null);
    }
  }, [searchParams]);

  useEffect(() => {
    if (!demo) return;

    const items = sharedComplaints.map(row => {
      const item = toComplaintItem(row);
      item.id = `CF-DEMO-${row.id}`;
      item.meta = `${row.category} - Demo report`;

      if (row.resolution_notes) {
        item.detailText = row.resolution_notes;
      }

      if (row.before_image) {
        item.thumbnail = row.before_image;
        item.thumbnailAlt = "Before repair photograph";
      }

      return item;
    });

    const pins = sharedComplaints.map(row => {
      const pin = toGeoPin(row);
      pin.id = `CF-DEMO-${row.id}`;
      pin.submitted = false;
      return pin;
    });

    setComplaints([...items, ...DEMO_COMPLAINTS]);
    setLivePins(pins);
  }, [demo, sharedComplaints]);

  const appendDemoReport = async (draft: ReportDraft) => {
    if (!demo && !token) throw new Error("Please sign in first.");
    const saved: StoredComplaint = demo
      ? {
          id: Date.now(),
          category: draft.category,
          title: `${draft.category} issue at ${draft.location || "Reported location"}`,
          description: draft.description,
          location_name: draft.location,
          latitude: draft.latitude,
          longitude: draft.longitude,
          status: "AI Triaging",
          priority: "Pending",
          created_at: new Date().toISOString(),
        }
      : await createComplaint(draft, token!);

    if (demo) {
      addDemoComplaint({
        ...saved,
        before_evidence: draft.before_image ? draft.before_evidence : undefined, before_fingerprint: draft.before_image ? draft.before_fingerprint : undefined,
        before_image: draft.before_image,
      });
    }

    let photoUploadFailed = false;

    if (!demo && token && draft.before_image) {
      try {
        const photoResponse = await fetch(draft.before_image);
        const photoBlob = await photoResponse.blob();

        await uploadComplaintImage(
          saved.id,
          "Before",
          photoBlob,
          token
        );
      } catch (error) {
        console.error("Cloud photo upload failed:", error);
        photoUploadFailed = true;
      }
    }

    const newComplaint = toComplaintItem(saved);

    if (!demo && draft.before_image && !photoUploadFailed) {
      newComplaint.thumbnail = draft.before_image;
      newComplaint.thumbnailAlt = "Before repair photograph";
    }

    if (demo) {
      newComplaint.id = `CF-DEMO-${saved.id}`;
      newComplaint.meta = `${draft.category} - Demo report`;

      if (draft.before_image) {
        newComplaint.thumbnail = draft.before_image;
        newComplaint.thumbnailAlt = "Before repair photograph";
      }
    }
    const newPin = toGeoPin(saved);

    if (demo) {
      newPin.id = newComplaint.id;
      newPin.submitted = false;
    }

    setComplaints(previous => [
      newComplaint,
      ...previous.filter(item => item.id !== newComplaint.id)
    ]);

    setLivePins(previous => [
      newPin,
      ...previous.filter(pin => pin.id !== newPin.id)
    ]);

    setLatestPin(newPin);
    handleCategoryChange(null);

    setAssistantInsight(
      demo
        ? `Complaint ${newComplaint.id} added to the demo workspace.`
        : photoUploadFailed ? `Complaint ${newComplaint.id} saved, but photo upload failed.` : `Complaint ${newComplaint.id} saved successfully to cloud storage.`
    );
  };

  const processedDraft = useRef<ReportDraft | null>(null);

  useEffect(() => {
    const draft = locationState?.submittedDraft;

    if (!draft || processedDraft.current === draft) return;

    processedDraft.current = draft;

    void appendDemoReport(draft)
      .then(() => {
        window.history.replaceState(
          { ...window.history.state, usr: null },
          document.title
        );
      })
      .catch(() => {
        setAssistantInsight(
          "Unable to save landing-page report. Please try again."
        );
      });

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locationState]);

  const handleCategoryChange = (category: InfrastructureCategoryName | null) => {
    setSelectedCategory(category);
    if (category) {
      setSearchParams({ category }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
    }
  };

  const handleModalSubmit = async (draft: ReportDraft) => {
    await appendDemoReport(draft);
    setReportModalOpen(false);
  };

  const extraReportsCount = complaints.length - DEMO_COMPLAINTS.length;

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-light-background text-light-on-background font-body antialiased">
      <DashboardSidebar
        reportCount={complaints.length}
        activeSection={activeSection}
        onSelectSection={setActiveSection}
      />

      <main
        id="dashboard"
        className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 flex flex-col gap-4 sm:gap-gutter-lg max-w-7xl mx-auto w-full"
      >
        {/* Welcome Section & Prominent Report an Issue CTA */}
        <section className="bg-light-surface border border-light-outline-variant rounded-md p-3 sm:p-6 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-3 sm:gap-gutter-md">
          <div className="flex flex-col gap-2 max-w-prose">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                <select
  aria-label="Select city"
  value={city.name}
  onChange={(event) => {
    const next = CITIES.find(c => c.name === event.target.value);
    if (next) setCity(next);
  }}
  className="bg-transparent font-semibold cursor-pointer outline-none"
>
  {CITIES.map(c => (
    <option key={c.name} value={c.name}>
      {c.name}
    </option>
  ))}
</select>
              </span>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-light-surface-container text-light-on-surface-variant font-mono text-mono-sm">
                Demo Data
              </span>
            </div>
            <h1 className="font-display text-xl sm:text-display-md-mobile md:text-headline-lg text-light-on-surface text-balance">
              Welcome back, {isGovernment ? "Government Official" : demo ? "Citizen" : user?.full_name ?? "Citizen"}
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
              Monitor neighborhood infrastructure health, filter active demo complaints, and inspect
              simulated CivicGraph root-cause diagnostics.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => demo ? navigate("/") : logout()}
              className="px-3 py-2.5 sm:px-5 sm:py-3 rounded border border-light-outline-variant hover:bg-light-surface-container font-semibold"
            >
              {demo ? "Back to Home" : "Sign out"}
            </button>
            <button
              type="button"
              hidden={isGovernment} onClick={() => setReportModalOpen(true)}
              className="inline-flex items-center justify-center gap-2 sm:gap-gutter-sm px-3 py-2.5 sm:px-6 sm:py-3.5 rounded bg-light-primary-container text-light-on-primary font-label text-label-lg shadow-sm hover:bg-light-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-secondary focus-visible:ring-offset-2 transition-all duration-state-change hover:-translate-y-0.5"
            >
              <PlusCircle className="w-5 h-5 text-teal-accent" aria-hidden="true" />
              <span>Report an Issue</span>
            </button>
          </div>
        </section>

        

        <KpiAnalyticsSection extraReportsCount={extraReportsCount} />

        <DashboardCategoriesSection
          selectedCategory={selectedCategory}
          onSelectCategory={handleCategoryChange}
        />

        {/* Main Workspace Grid: Map + Recent Complaints (Left) & CivicGraph AI Panel (Right) */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-lg items-start">
          <div className="xl:col-span-7 flex flex-col gap-gutter-lg">
            <InfrastructureMapSection city={city} livePins={livePins} latestPin={latestPin}
              selectedCategory={selectedCategory}
              onFilterChange={handleCategoryChange}
            />
            <RecentComplaintsSection
              complaints={complaints}
              selectedCategory={selectedCategory}
              onResetFilter={() => handleCategoryChange(null)}
            />
          </div>

          <CivicGraphAssistantPanel externalInsight={assistantInsight} />
        </div>
      </main>

      <ReportIssueModal
        open={reportModalOpen}
        onClose={() => setReportModalOpen(false)}
        onSubmit={handleModalSubmit}
        theme="light"
      />
    </div>
  );
}























