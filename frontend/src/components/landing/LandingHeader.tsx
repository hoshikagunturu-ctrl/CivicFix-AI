import { useAuth } from "../../context/AuthContext";
import { useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { BrandMark } from "../BrandMark";

const NAV_LINKS = [
  { href: "#home", label: "Home", isPrimary: true },
  { href: "#features", label: "Features", isPrimary: false },
  { href: "#how-it-works", label: "How It Works", isPrimary: false },
  { href: "#about", label: "About", isPrimary: false },
];

interface LandingHeaderProps {
  portal: "citizen" | "government";
  onPortalChange: (portal: "citizen" | "government") => void;
}

export function LandingHeader({ portal, onPortalChange }: LandingHeaderProps) {
  const { user, isAuthenticated } = useAuth();

  const matchingAccount = isAuthenticated && user &&
    (portal === "citizen"
      ? user.role === "citizen"
      : user.role !== "citizen");

  const portalPath = matchingAccount
    ? (portal === "citizen" ? "/dashboard" : "/government")
    : `/login?portal=${portal}`;

  const portalLabel = matchingAccount ? "My Dashboard" : "Login";

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-dark-background/85 backdrop-blur-md border-b border-dark-outline-variant">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 py-3.5 flex items-center justify-between gap-4">
        <BrandMark to="/" variant="dark" size="md" />

        <nav className="hidden md:flex items-center gap-6" aria-label="Primary navigation">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className={`font-label text-label-lg transition-colors duration-state-change ${
                item.isPrimary
                  ? "text-off-white hover:text-teal-accent"
                  : "text-dark-on-surface-variant hover:text-off-white"
              }`}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            to={portal === "citizen" ? "/demo" : "/demo-government"}
            className="hidden md:inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded border border-teal-accent text-teal-accent font-label text-label-lg hover:bg-teal-accent hover:text-midnight-navy transition-colors"
          >
            <span>Launch Dashboard</span>
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </Link>
          <Link
            to={portalPath}
            className="hidden md:inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-teal-accent text-midnight-navy font-label text-label-lg hover:bg-sky-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-blue transition-colors duration-state-change"
          >
            <span>{portalLabel}</span>
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </Link>

          <select
            aria-label="Select portal"
            value={portal}
            onChange={e => onPortalChange(e.target.value as "citizen" | "government")}
            className="hidden md:block bg-dark-surface text-off-white border border-dark-outline-variant rounded px-3 py-2.5 font-label cursor-pointer"
          >
            <option value="citizen">Citizen</option>
            <option value="government">Government</option>
          </select>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileMenuOpen}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded border border-dark-outline-variant bg-dark-surface text-off-white hover:border-teal-accent transition-colors duration-state-change"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
            className="overflow-hidden md:hidden border-t border-dark-outline-variant bg-dark-background"
          >
            <div className="px-4 py-4 flex flex-col gap-3">
              {NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`font-label text-label-lg py-1.5 ${
                    item.isPrimary ? "text-off-white" : "text-dark-on-surface-variant"
                  }`}
                >
                  {item.label}
                </a>
              ))}
              <select
                aria-label="Select portal"
                value={portal}
                onChange={e => onPortalChange(e.target.value as "citizen" | "government")}
                className="w-full bg-dark-surface text-off-white border border-dark-outline-variant rounded px-3 py-3 font-label cursor-pointer"
              >
                <option value="citizen">Citizen</option>
                <option value="government">Government</option>
              </select>

              <Link
                to={portal === "citizen" ? "/demo" : "/demo-government"}
                onClick={() => setMobileMenuOpen(false)}
                className="inline-flex w-full items-center justify-center gap-2 px-4 py-3 rounded border border-teal-accent text-teal-accent font-label"
              >
                <span>Launch Dashboard</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </Link>

              <Link
                to={portalPath}
                onClick={() => setMobileMenuOpen(false)}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-teal-accent text-midnight-navy font-label text-label-lg mt-1 hover:bg-sky-blue transition-colors duration-state-change"
              >
                <span>{portalLabel}</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}



