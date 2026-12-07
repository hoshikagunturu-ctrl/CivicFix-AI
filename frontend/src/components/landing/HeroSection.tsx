import { Link } from "react-router-dom";
import { motion } from "motion/react";
import {
  Construction,
  GitBranch,
  LayoutDashboard,
  Lightbulb,
  PlusCircle,
  Sparkles,
} from "lucide-react";
import heroSkylineImg from "../../assets/images/hero-skyline.jpg";

interface HeroSectionProps {
  onOpenReportModal: () => void;
}

export function HeroSection({ onOpenReportModal }: HeroSectionProps) {
  return (
    <section id="home" className="relative overflow-hidden border-b border-dark-outline-variant">
      {/* Background City Photography + Gradient Scrim + Network Overlay */}
      <div className="absolute inset-0 z-0">
        <img
          src={heroSkylineImg}
          alt="Modern Indian smart city skyline with elevated metro viaduct and illuminated urban boulevard"
          className="w-full h-full object-cover opacity-50"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-midnight-navy via-midnight-navy/85 to-deep-navy/65" />
        <div className="absolute inset-0 bg-gradient-to-t from-midnight-navy via-transparent to-midnight-navy/55" />

        {/* Subtle Digital Network SVG Overlay */}
        <svg
          className="absolute inset-0 w-full h-full opacity-50 pointer-events-none"
          viewBox="0 0 1280 720"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <line
            x1="720"
            y1="190"
            x2="960"
            y2="270"
            stroke="#14B8A6"
            strokeWidth="1.5"
            className="network-line-animated"
          />
          <line
            x1="960"
            y1="270"
            x2="1120"
            y2="170"
            stroke="#38BDF8"
            strokeWidth="1.5"
            className="network-line-animated"
          />
          <line
            x1="960"
            y1="270"
            x2="880"
            y2="450"
            stroke="#14B8A6"
            strokeWidth="1.5"
            className="network-line-animated"
          />
          <line
            x1="880"
            y1="450"
            x2="1100"
            y2="490"
            stroke="#38BDF8"
            strokeWidth="1.5"
            className="network-line-animated"
          />
          <circle cx="720" cy="190" r="5" fill="#14B8A6" />
          <circle cx="960" cy="270" r="7" fill="#38BDF8" />
          <circle cx="1120" cy="170" r="5" fill="#14B8A6" />
          <circle cx="880" cy="450" r="6" fill="#14B8A6" />
          <circle cx="1100" cy="490" r="5" fill="#38BDF8" />
        </svg>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 lg:py-28 grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
        {/* Hero Copy */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.2, 0, 0, 1] }}
          className="lg:col-span-7 flex flex-col gap-5"
        >
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-dark-surface/85 backdrop-blur-md border border-teal-accent/40 text-teal-accent font-label text-label-md">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Beyond Complaints. Toward Root Causes.</span>
            </span>
            <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-dark-surface/75 border border-dark-outline-variant text-dark-on-surface-variant font-mono text-mono-sm">
              Simulated Demo
            </span>
          </div>

          <div className="font-display text-display-md-mobile md:text-display-md font-bold text-off-white tracking-tight leading-none">
            CivicFix <span className="text-teal-accent">AI</span>
          </div>

          <h1 className="font-display text-display-lg-mobile md:text-display-lg text-off-white text-balance">
            Smarter Cities. <span className="text-teal-accent">Connected Solutions.</span>
          </h1>

          <p className="font-body text-body-lg text-dark-on-surface-variant max-w-prose text-pretty">
            CivicFix AI transforms scattered neighborhood complaints into actionable infrastructure
            intelligence. Our CivicGraph architecture links symptoms across wards to illustrate how
            systemic failures can be diagnosed before they escalate.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              type="button"
              onClick={onOpenReportModal}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-teal-accent text-midnight-navy font-label text-label-lg hover:bg-sky-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-blue transition-all duration-state-change hover:-translate-y-0.5"
            >
              <PlusCircle className="w-5 h-5" aria-hidden="true" />
              <span>Report an Issue</span>
            </button>

            <Link
              to="/dashboard"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded bg-dark-surface/80 backdrop-blur-md border border-dark-outline-variant text-off-white font-label text-label-lg hover:border-teal-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-accent transition-all duration-state-change hover:-translate-y-0.5"
            >
              <LayoutDashboard className="w-5 h-5 text-sky-blue" aria-hidden="true" />
              <span>Explore Dashboard</span>
            </Link>
          </div>

          {/* Demo Telemetry Bar */}
          <div className="grid grid-cols-3 gap-4 pt-6 border-t border-dark-outline-variant/70 max-w-lg">
            <div>
              <p className="font-display text-headline-md text-off-white tabular-nums">6</p>
              <p className="font-body text-body-sm text-dark-on-surface-variant">
                Urban utility domains
              </p>
            </div>
            <div>
              <p className="font-display text-headline-md text-teal-accent">CivicGraph</p>
              <p className="font-body text-body-sm text-dark-on-surface-variant">
                Root-cause clustering
              </p>
            </div>
            <div>
              <p className="font-display text-headline-md text-sky-blue">Demo</p>
              <p className="font-body text-body-sm text-dark-on-surface-variant">
                Simulated Ward 4 data
              </p>
            </div>
          </div>
        </motion.div>

        {/* Floating Infrastructure Incident Cards */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1, ease: [0.2, 0, 0, 1] }}
          className="lg:col-span-5 flex flex-col gap-4"
        >
          <article className="bg-dark-surface/85 backdrop-blur-md border border-teal-accent/40 rounded-lg p-5 shadow-lg flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-mono text-mono-sm text-teal-accent tabular-nums">
                <GitBranch className="w-4 h-4" aria-hidden="true" />
                CLUSTER #D-14 · DEMO DATA
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-dark-secondary-container text-dark-on-secondary-container font-label text-label-sm">
                Demo Linked
              </span>
            </div>
            <h2 className="font-title text-title-md text-off-white">
              3 Drainage Reports → 1 Blocked Storm Culvert
            </h2>
            <p className="font-body text-body-sm text-dark-on-surface-variant">
              Simulated scenario: waterlogging reports at Elm Blvd, 14th Cross, and Metro Gate 2
              group to upstream culvert sediment for a single hydro-jetting dispatch.
            </p>
          </article>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <article className="bg-dark-surface/80 backdrop-blur-md border border-dark-outline-variant rounded-lg p-4 flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-mono-sm text-sky-blue tabular-nums">CF-2041</span>
                <Construction className="w-4 h-4 text-sky-blue" aria-hidden="true" />
              </div>
              <p className="font-label text-label-lg text-off-white">Oakridge Ave Sub-Base</p>
              <p className="font-body text-body-sm text-dark-on-surface-variant">
                Crew #R-07 en route · Demo SLA
              </p>
            </article>

            <article className="bg-dark-surface/80 backdrop-blur-md border border-dark-outline-variant rounded-lg p-4 flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-mono-sm text-teal-accent tabular-nums">CF-2035</span>
                <Lightbulb className="w-4 h-4 text-teal-accent" aria-hidden="true" />
              </div>
              <p className="font-label text-label-lg text-off-white">14th North Relay Fault</p>
              <p className="font-body text-body-sm text-dark-on-surface-variant">
                2 crosswalk poles grouped
              </p>
            </article>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
