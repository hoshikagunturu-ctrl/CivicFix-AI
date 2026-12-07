import { Link } from "react-router-dom";

interface BrandMarkProps {
  to?: string;
  variant?: "dark" | "light";
  subtitle?: string;
  size?: "sm" | "md" | "lg";
  onClick?: () => void;
}

export function BrandMark({
  to = "/",
  variant = "dark",
  subtitle = "Beyond Complaints. Toward Root Causes.",
  size = "md",
  onClick,
}: BrandMarkProps) {
  const isDark = variant === "dark";

  const iconBoxClasses =
    size === "lg"
      ? "w-11 h-11"
      : size === "sm"
        ? "w-9 h-9"
        : "w-10 h-10";

  const iconClasses = size === "sm" ? "w-5 h-5" : "w-6 h-6";

  const titleClasses =
    size === "lg"
      ? "text-headline-md"
      : size === "sm"
        ? "text-title-lg"
        : "text-headline-lg";

  return (
    <Link
      to={to}
      onClick={onClick}
      className={`flex items-center gap-3 group focus-visible:outline-none focus-visible:ring-2 rounded ${
        isDark
          ? "focus-visible:ring-teal-accent"
          : "focus-visible:ring-light-secondary"
      }`}
    >
      <div
        className={`${iconBoxClasses} rounded-md flex items-center justify-center shrink-0 ${
          isDark
            ? "bg-dark-surface border border-teal-accent/40 text-teal-accent"
            : "bg-light-primary-container text-teal-accent shadow-sm"
        }`}
      >
        <svg
          className={iconClasses}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 22s-8-4.5-8-11.8A8 8 0 0 1 12 2a8 8 0 0 1 8 8.2c0 7.3-8 11.8-8 11.8z" />
          <circle cx="12" cy="10" r="3" />
        </svg>
      </div>
      <div className="flex flex-col">
        <span
          className={`font-display ${titleClasses} tracking-tight leading-none font-bold ${
            isDark ? "text-off-white" : "text-light-primary-container"
          }`}
        >
          CivicFix{" "}
          <span className={isDark ? "text-teal-accent" : "text-light-secondary"}>
            AI
          </span>
        </span>
        {subtitle && (
          <span
            className={`font-label text-label-sm mt-0.5 ${
              isDark
                ? "text-dark-on-surface-variant"
                : "text-light-on-surface-variant"
            }`}
          >
            {subtitle}
          </span>
        )}
      </div>
    </Link>
  );
}
