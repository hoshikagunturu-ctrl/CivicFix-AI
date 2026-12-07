import { useAuth } from "../context/AuthContext";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { LandingHeader } from "../components/landing/LandingHeader";
import { HeroSection } from "../components/landing/HeroSection";
import { CivicGraphSection } from "../components/landing/CivicGraphSection";
import { CategoriesSection } from "../components/landing/CategoriesSection";
import { FeaturesBentoSection } from "../components/landing/FeaturesBentoSection";
import { WorkflowSection } from "../components/landing/WorkflowSection";
import { AboutCtaSection } from "../components/landing/AboutCtaSection";
import { LandingFooter } from "../components/landing/LandingFooter";
import { ReportIssueModal, type ReportDraft } from "../components/ReportIssueModal";

export function LandingPage() {
  const { user, isAuthenticated } = useAuth();
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const navigate = useNavigate();
  const [portal, setPortal] = useState<"citizen" | "government">("citizen");

  useEffect(() => {
    document.title = "CivicFix AI — Smarter Cities. Connected Solutions.";
  }, []);

  const handleReportSubmit = (draft: ReportDraft) => {
    setReportModalOpen(false);
    navigate("/dashboard", { state: { submittedDraft: draft } });
  };

  return (
    <div className="min-h-screen flex flex-col bg-dark-background text-dark-on-background font-body antialiased selection:bg-teal-accent selection:text-midnight-navy">
      <LandingHeader portal={portal} onPortalChange={setPortal} />

      {portal === "government" && (
        <section className="border-b border-teal-accent bg-dark-surface px-6 py-5 text-center">
          <h2 className="text-xl font-bold text-teal-accent">
            Government Portal
          </h2>
          <p className="text-off-white mt-2 font-semibold">
            Authorized Access Only
          </p>
          <p className="text-sm text-dark-on-surface-variant mt-1">
            For authorized government officials and municipal employees.
          </p>
          <p className="text-xs text-dark-on-surface-variant mt-2">
            Launch Dashboard opens the sample demonstration workspace.
          </p>
        </section>
      )}

      <main className="flex-1">
        <HeroSection onOpenReportModal={() => {
          if (portal === "government") {
            navigate("/login?portal=government");
            return;
          }
          if (!isAuthenticated) {
            navigate("/login");
          } else if (user?.role !== "citizen") {
            navigate("/government");
          } else {
            setReportModalOpen(true);
          }
        }} />
        <CivicGraphSection />
        <CategoriesSection />
        <FeaturesBentoSection />
        <WorkflowSection />
        <AboutCtaSection portal={portal} />
      </main>

      <LandingFooter />

      <ReportIssueModal
        open={reportModalOpen}
        onClose={() => setReportModalOpen(false)}
        onSubmit={handleReportSubmit}
        theme="dark"
        showDashboardShortcut
      />
    </div>
  );
}



