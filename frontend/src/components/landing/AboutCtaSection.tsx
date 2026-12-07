import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";

export function AboutCtaSection({ portal }: { portal: "citizen" | "government" }) {
  return (
    <motion.section
      id="about"
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.45, ease: [0.2, 0, 0, 1] }}
      className="py-16 sm:py-20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-dark-surface border border-teal-accent/35 rounded-lg p-8 sm:p-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="max-w-2xl flex flex-col gap-2">
            <h2 className="font-display text-headline-lg text-off-white">
              Experience the {portal === "government" ? "Government" : "Citizen"} Infrastructure Dashboard
            </h2>
            <p className="font-body text-body-md text-dark-on-surface-variant">
              Explore simulated Ward 4 demo telemetry, interactive map markers, and the CivicGraph AI
              demo assistant in our connected {portal === "government" ? "government" : "citizen"} portal.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to={portal === "government" ? "/demo-government" : "/demo"}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded bg-teal-accent text-midnight-navy font-label text-label-lg hover:bg-sky-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-blue transition-colors duration-state-change"
            >
              <span>Launch Dashboard</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </motion.section>
  );
}

