import { motion } from "motion/react";
import { PLATFORM_FEATURES } from "../../data/civicfixData";

export function FeaturesBentoSection() {
  return (
    <motion.section
      id="features"
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.45, ease: [0.2, 0, 0, 1] }}
      className="py-16 sm:py-20 border-b border-dark-outline-variant bg-dark-surface-container-low"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-gutter-xl">
        <div className="max-w-2xl flex flex-col gap-2">
          <span className="font-label text-label-md text-teal-accent uppercase tracking-wider">
            Platform Capabilities
          </span>
          <h2 className="font-display text-display-md-mobile md:text-display-md text-off-white text-balance">
            Built for rapid citizen reporting and deep municipal intelligence
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter-lg">
          {PLATFORM_FEATURES.map((feature) => {
            const Icon = feature.icon;
            const isTeal = feature.accent === "teal";
            return (
              <article
                key={feature.title}
                className={`${feature.colSpanClass} bg-dark-surface border border-dark-outline-variant rounded-lg p-6 flex flex-col justify-between gap-4`}
              >
                <div
                  className={`w-11 h-11 rounded-md flex items-center justify-center ${
                    isTeal
                      ? "bg-dark-secondary-container text-teal-accent"
                      : "bg-dark-tertiary-container text-sky-blue"
                  }`}
                >
                  <Icon className="w-6 h-6" aria-hidden="true" />
                </div>
                <div className="flex flex-col gap-2">
                  <h3 className="font-display text-headline-md text-off-white">
                    {feature.title}
                  </h3>
                  <p className="font-body text-body-md text-dark-on-surface-variant text-pretty">
                    {feature.description}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </motion.section>
  );
}
