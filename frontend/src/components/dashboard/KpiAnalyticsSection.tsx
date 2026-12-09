import { useState as useApprovalState, useEffect as useApprovalEffect } from "react";
import { useDemoComplaints } from "../../services/demoComplaintStore";
import { CheckCircle2, Clock, FileText, GitBranch } from "lucide-react";

interface KpiAnalyticsSectionProps {
  extraReportsCount: number;
}

export function KpiAnalyticsSection({ extraReportsCount }: KpiAnalyticsSectionProps) {
  const sharedComplaints = useDemoComplaints();

  const isDemo = ["/demo", "/demo-government"].includes(
    window.location.pathname
  );

  const reports = isDemo ? sharedComplaints : [];

  function readApprovedIds(): string[] {
    try {
      const saved = JSON.parse(
        localStorage.getItem("civicfix_approved_ids") || "[]"
      );
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  }

  const [approvedIds, setApprovedIds] =
    useApprovalState<string[]>(readApprovedIds);

  useApprovalEffect(() => {
    const sync = () => setApprovedIds(readApprovedIds());

    window.addEventListener("storage", sync);
    window.addEventListener("civicfix-approval", sync);

    sync();

    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("civicfix-approval", sync);
    };
  }, []);

  const resolvedCount = 12 + (isDemo
    ? new Set([
        ...approvedIds,
        ...reports
          .filter(c => c.status === "Resolved" && Boolean(c.approved_at))
          .map(c => `CF-DEMO-${c.id}`)
      ]).size
    : 0);

  const inProgressCount = 4 + reports.filter(
    c => ["Assigned", "In Progress", "Pending Verification"].includes(c.status)
  ).length;

  const totalReports = 18 + (
    isDemo ? reports.length : extraReportsCount
  );

  const linkedCount = 6 + extraReportsCount;

  const triagingCount = Math.max(
    0,
    totalReports - resolvedCount - inProgressCount
  );

  const closedPct = Math.round(
    (resolvedCount / totalReports) * 100
  );

  const circumference = 2 * Math.PI * 38;

  const resolvedArc =
    circumference * resolvedCount / totalReports;

  const progressArc =
    circumference * inProgressCount / totalReports;

  const triagingArc =
    circumference * triagingCount / totalReports;

  return (
    <section
      aria-label="Complaint status summary and analytics"
      className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-md items-stretch"
    >
      {/* 4 KPI Cards (7/12) */}
      <div className="xl:col-span-7 grid grid-cols-2 gap-2 sm:gap-gutter-md items-stretch">
        <article className="h-full bg-light-surface border border-light-outline-variant rounded-md p-3 sm:p-5 shadow-sm flex flex-col justify-between gap-2 sm:gap-gutter-sm">
          <header className="flex items-center justify-between gap-2">
            <span className="font-label text-label-md text-light-on-surface-variant">
              Total Reports (Demo)
            </span>
            <div className="w-8 h-8 rounded bg-light-surface-container text-light-primary-container flex items-center justify-center">
              <FileText className="w-4 h-4" aria-hidden="true" />
            </div>
          </header>
          <div>
            <p className="font-display text-headline-lg text-light-on-surface tabular-nums">
              {totalReports}
            </p>
            <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
              {3 + extraReportsCount} submitted in simulated 30-day window
            </p>
          </div>
        </article>

        <article className="h-full bg-light-surface border border-light-outline-variant rounded-md p-3 sm:p-5 shadow-sm flex flex-col justify-between gap-2 sm:gap-gutter-sm">
          <header className="flex items-center justify-between gap-2">
            <span className="font-label text-label-md text-light-on-surface-variant">
              In Progress
            </span>
            <div className="w-8 h-8 rounded bg-warning-container text-on-warning-container flex items-center justify-center">
              <Clock className="w-4 h-4" aria-hidden="true" />
            </div>
          </header>
          <div>
            <p className="font-display text-headline-lg text-light-on-surface tabular-nums">
              {inProgressCount}
            </p>
            <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
              Simulated crew dispatch window
            </p>
          </div>
        </article>

        <article className="h-full bg-light-surface border border-light-outline-variant rounded-md p-3 sm:p-5 shadow-sm flex flex-col justify-between gap-2 sm:gap-gutter-sm">
          <header className="flex items-center justify-between gap-2">
            <span className="font-label text-label-md text-light-on-surface-variant">
              Root-Cause Linked (Demo)
            </span>
            <div className="w-8 h-8 rounded bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center">
              <GitBranch className="w-4 h-4" aria-hidden="true" />
            </div>
          </header>
          <div>
            <p className="font-display text-headline-lg text-light-on-surface tabular-nums">
              {linkedCount}
            </p>
            <p className="font-body text-body-sm text-light-secondary tabular-nums">
              2 simulated clusters modeled
            </p>
          </div>
        </article>

        <article className="h-full bg-light-surface border border-light-outline-variant rounded-md p-3 sm:p-5 shadow-sm flex flex-col justify-between gap-2 sm:gap-gutter-sm">
          <header className="flex items-center justify-between gap-2">
            <span className="font-label text-label-md text-light-on-surface-variant">
              Resolved
            </span>
            <div className="w-8 h-8 rounded bg-success-container text-on-success-container flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            </div>
          </header>
          <div>
            <p className="font-display text-headline-lg text-light-on-surface tabular-nums">
              {resolvedCount}
            </p>
            <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
              Photo-verified closures (Demo)
            </p>
          </div>
        </article>
      </div>

      {/* Complaint Status Chart & Progress Indicators (5/12) */}
      <article className="xl:col-span-5 bg-light-surface border border-light-outline-variant rounded-md p-5 shadow-sm flex flex-col justify-between gap-4">
        <header className="flex items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-title-lg text-light-on-surface">
              Resolution Breakdown
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Ward 4 lifecycle progress (Demo Data)
            </p>
          </div>
          <span className="font-mono text-mono-sm text-light-secondary tabular-nums">
            {closedPct}% Closed
          </span>
        </header>

        <div className="flex flex-col sm:flex-row items-center gap-5">
          {/* SVG Donut Chart */}
          <div className="relative w-28 h-28 shrink-0">
            <svg
              className="w-28 h-28 -rotate-90"
              viewBox="0 0 100 100"
              aria-label="Complaint status breakdown chart"
            >
              <circle cx="50" cy="50" r="38" fill="none" stroke="#E2E8F0" strokeWidth="12" />
              <circle
                cx="50"
                cy="50"
                r="38"
                fill="none"
                stroke="#0F766E"
                strokeWidth="12"
                strokeDasharray={`${resolvedArc} ${circumference}`}
                strokeDashoffset="0"
              />
              <circle
                cx="50"
                cy="50"
                r="38"
                fill="none"
                stroke="#B45309"
                strokeWidth="12"
                strokeDasharray={`${progressArc} ${circumference}`}
                strokeDashoffset={-resolvedArc}
              />
              <circle
                cx="50"
                cy="50"
                r="38"
                fill="none"
                stroke="#1D4ED8"
                strokeWidth="12"
                strokeDasharray={`${triagingArc} ${circumference}`}
                strokeDashoffset={-(resolvedArc + progressArc)}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-display text-title-lg text-light-on-surface tabular-nums">
                {totalReports}
              </span>
              <span className="font-body text-body-sm text-light-on-surface-variant">Total</span>
            </div>
          </div>

          {/* Progress Bars */}
          <div className="flex-1 w-full flex flex-col gap-3">
            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between text-body-sm">
                <span className="font-label text-label-md text-light-on-surface">Resolved</span>
                <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                  {resolvedCount} ({Math.round((resolvedCount / totalReports) * 100)}%)
                </span>
              </div>
              <div className="h-2 rounded-full bg-light-surface-container overflow-hidden">
                <div
                  className="h-full bg-success rounded-full transition-all duration-300"
                  style={{ width: `${Math.round((resolvedCount / totalReports) * 100)}%` }}
                />
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between text-body-sm">
                <span className="font-label text-label-md text-light-on-surface">In Progress</span>
                <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                  {inProgressCount} ({Math.round((inProgressCount / totalReports) * 100)}%)
                </span>
              </div>
              <div className="h-2 rounded-full bg-light-surface-container overflow-hidden">
                <div
                  className="h-full bg-warning rounded-full transition-all duration-300"
                  style={{ width: `${Math.round((inProgressCount / totalReports) * 100)}%` }}
                />
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between text-body-sm">
                <span className="font-label text-label-md text-light-on-surface">
                  Demo Triaging
                </span>
                <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                  {triagingCount} ({Math.round((triagingCount / totalReports) * 100)}%)
                </span>
              </div>
              <div className="h-2 rounded-full bg-light-surface-container overflow-hidden">
                <div
                  className="h-full bg-info rounded-full transition-all duration-300"
                  style={{ width: `${Math.round((triagingCount / totalReports) * 100)}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </article>
    </section>
  );
}


