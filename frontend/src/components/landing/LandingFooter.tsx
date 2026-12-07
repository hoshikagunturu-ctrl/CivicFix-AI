import { Link } from "react-router-dom";

export function LandingFooter() {
  return (
    <footer className="border-t border-dark-outline-variant bg-midnight-navy py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div className="flex flex-col gap-1">
          <span className="font-display text-title-lg text-off-white">
            CivicFix <span className="text-teal-accent">AI</span>
          </span>
          <span className="font-body text-body-sm text-dark-on-surface-variant">
            Beyond Complaints. Toward Root Causes. · National Hackathon Demo (Simulated Data)
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-6">
          <a
            href="#home"
            className="font-body text-body-sm text-dark-on-surface-variant hover:text-off-white transition-colors duration-state-change"
          >
            Home
          </a>
          <a
            href="#features"
            className="font-body text-body-sm text-dark-on-surface-variant hover:text-off-white transition-colors duration-state-change"
          >
            Features
          </a>
          <a
            href="#how-it-works"
            className="font-body text-body-sm text-dark-on-surface-variant hover:text-off-white transition-colors duration-state-change"
          >
            How It Works
          </a>
          <Link
            to="/dashboard"
            className="font-label text-label-md text-teal-accent hover:text-sky-blue transition-colors duration-state-change"
          >
            Citizen Dashboard
          </Link>
        </div>
      </div>
    </footer>
  );
}
