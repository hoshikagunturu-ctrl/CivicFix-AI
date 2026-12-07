import { motion } from "motion/react";
import { WORKFLOW_STEPS } from "../../data/civicfixData";

export function WorkflowSection() {
  return (
    <motion.section
      id="how-it-works"
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.45, ease: [0.2, 0, 0, 1] }}
      className="py-16 sm:py-20 border-b border-dark-outline-variant"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-gutter-xl">
        <div className="max-w-2xl flex flex-col gap-2">
          <span className="font-label text-label-md text-sky-blue uppercase tracking-wider">
            How It Works
          </span>
          <h2 className="font-display text-display-md-mobile md:text-display-md text-off-white text-balance">
            From citizen observation to verified resolution
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-gutter-md">
          {WORKFLOW_STEPS.map((step, idx) => {
            const Icon = step.icon;
            const isTeal = step.accent === "teal";
            return (
              <motion.div
                key={step.title}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.35, delay: idx * 0.05, ease: [0.2, 0, 0, 1] }}
                className="bg-dark-surface border border-dark-outline-variant rounded-lg p-5 flex flex-col gap-3"
              >
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    isTeal
                      ? "bg-dark-secondary-container text-teal-accent"
                      : "bg-dark-tertiary-container text-sky-blue"
                  }`}
                >
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="font-display text-title-lg text-off-white">{step.title}</h3>
                <p className="font-body text-body-sm text-dark-on-surface-variant">
                  {step.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </motion.section>
  );
}
