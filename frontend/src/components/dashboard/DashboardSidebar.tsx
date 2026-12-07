import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import {
  ClipboardList,
  Home,
  Layers,
  LayoutDashboard,
  Map,
  Menu,
  Settings,
  Sparkles,
  X,
} from "lucide-react";
import { BrandMark } from "../BrandMark";

interface DashboardSidebarProps {
  reportCount: number;
  activeSection: string;
  onSelectSection: (sectionId: string) => void;
}

const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "complaints", label: "My Reports", icon: ClipboardList, showBadge: true },
  { id: "map-section", label: "Infrastructure Map", icon: Map },
  { id: "categories", label: "Service Categories", icon: Layers },
  { id: "ai-assistant", label: "CivicGraph AI", icon: Sparkles },
];

export function DashboardSidebar({
  reportCount,
  activeSection,
  onSelectSection,
}: DashboardSidebarProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => {
    if (!drawerOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [drawerOpen]);

  const handleNavClick = (id: string) => {
    onSelectSection(id);
    setDrawerOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <>
      {/* Mobile Top Header */}
      <header className="lg:hidden sticky top-0 z-30 bg-light-surface border-b border-light-outline-variant px-4 py-3 flex items-center justify-between gap-gutter-sm">
        <BrandMark to="/" variant="light" size="sm" />

        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          aria-label="Open navigation menu"
          aria-expanded={drawerOpen}
          className="inline-flex items-center justify-center w-10 h-10 rounded border border-light-outline-variant bg-light-surface text-light-on-surface hover:bg-light-surface-container-low transition-colors duration-state-change"
        >
          <Menu className="w-5 h-5" aria-hidden="true" />
        </button>
      </header>

      {/* Mobile Navigation Drawer Overlay */}
      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 z-50 lg:hidden flex"
            role="dialog"
            aria-modal="true"
            aria-label="Navigation"
          >
            <div
              onClick={() => setDrawerOpen(false)}
              className="fixed inset-0 bg-light-scrim/40"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
              className="relative z-10 w-72 max-w-[85vw] min-h-screen bg-light-surface border-r border-light-outline-variant flex flex-col justify-between p-5"
            >
              <div className="flex flex-col gap-gutter-lg">
                <div className="flex items-center justify-between gap-2">
                  <BrandMark
                    to="/"
                    variant="light"
                    size="md"
                    subtitle="Ward 4 Portal"
                    onClick={() => setDrawerOpen(false)}
                  />
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(false)}
                    aria-label="Close navigation menu"
                    className="inline-flex items-center justify-center w-9 h-9 rounded border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container-low"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                <nav className="flex flex-col gap-1" aria-label="Mobile primary navigation">
                  {NAV_ITEMS.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeSection === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleNavClick(item.id)}
                        className={`flex items-center justify-between px-3 py-2.5 rounded font-label text-label-lg transition-colors duration-state-change text-left ${
                          isActive
                            ? "bg-light-primary-container text-light-on-primary"
                            : "text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface"
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <Icon
                            className={`w-4 h-4 ${isActive ? "text-teal-accent" : ""}`}
                            aria-hidden="true"
                          />
                          <span>{item.label}</span>
                        </span>
                        {item.showBadge && (
                          <span className="inline-flex items-center justify-center min-w-6 h-5 px-1.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm tabular-nums">
                            {reportCount}
                          </span>
                        )}
                      </button>
                    );
                  })}
                  <Link
                    to="/"
                    onClick={() => setDrawerOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2.5 rounded text-light-secondary hover:bg-light-surface-container-low font-label text-label-lg transition-colors duration-state-change"
                  >
                    <Home className="w-4 h-4" aria-hidden="true" />
                    <span>Landing Page</span>
                  </Link>
                </nav>
              </div>

              <div className="pt-4 border-t border-light-outline-variant flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center font-label text-label-md shrink-0">
                  ML
                </div>
                <div className="min-w-0">
                  <p className="font-label text-label-lg text-light-on-surface">Maya Lin</p>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    Ward 4 · Oakridge (Demo)
                  </p>
                </div>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Desktop Persistent Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:justify-between lg:w-72 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen bg-light-surface border-r border-light-outline-variant p-6">
        <div className="flex flex-col gap-gutter-xl">
          {/* Prominent Brand Block */}
          <div className="flex flex-col gap-3">
            <BrandMark to="/" variant="light" size="lg" />
            <p className="font-body text-body-sm text-light-on-surface-variant pt-2.5 border-t border-light-outline-variant">
              Beyond Complaints. Toward Root Causes.
            </p>
          </div>

          {/* Primary Navigation */}
          <nav className="flex flex-col gap-1.5" aria-label="Primary navigation">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`flex items-center justify-between px-3.5 py-2.5 rounded font-label text-label-lg transition-colors duration-state-change text-left ${
                    isActive
                      ? "bg-light-primary-container text-light-on-primary"
                      : "text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon
                      className={`w-4 h-4 ${isActive ? "text-teal-accent" : ""}`}
                      aria-hidden="true"
                    />
                    <span>{item.label}</span>
                  </span>
                  {item.showBadge && (
                    <span className="inline-flex items-center justify-center min-w-6 h-5 px-1.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm tabular-nums">
                      {reportCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Connected Screen Link */}
          <div className="flex flex-col gap-1.5 pt-4 border-t border-light-outline-variant">
            <span className="px-3.5 pb-1 font-label text-label-sm text-light-outline uppercase tracking-wider">
              Platform
            </span>
            <Link
              to="/"
              className="flex items-center gap-2.5 px-3.5 py-2 rounded text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface font-body text-body-md transition-colors duration-state-change"
            >
              <Home className="w-4 h-4" aria-hidden="true" />
              <span>Back to Overview</span>
            </Link>
          </div>
        </div>

        {/* Citizen Profile Footer */}
        <div className="relative pt-4 border-t border-light-outline-variant flex flex-col gap-2">
          <AnimatePresence>
            {settingsOpen && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
                transition={{ duration: 0.15 }}
                className="rounded border border-light-outline-variant bg-light-surface-container-low p-3 text-body-sm text-light-on-surface-variant shadow-sm"
              >
                <p className="font-label text-label-md text-light-on-surface">Demo Profile</p>
                <p className="mt-0.5">
                  Simulated citizen view for Ward 4 · Oakridge District. No live account connected.
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-full bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center font-label text-label-md shrink-0">
                ML
              </div>
              <div className="min-w-0">
                <p className="font-label text-label-lg text-light-on-surface">Maya Lin</p>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Ward 4 · Oakridge
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSettingsOpen((prev) => !prev)}
              aria-expanded={settingsOpen}
              aria-label="Account settings"
              className="inline-flex items-center justify-center w-8 h-8 rounded border border-light-outline-variant bg-light-surface text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface transition-colors duration-state-change"
            >
              <Settings className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}

