import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { INFRASTRUCTURE_CATEGORIES } from "../../data/civicfixData";

export function CategoriesSection() {
  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.45, ease: [0.2, 0, 0, 1] }}
      className="py-16 sm:py-20 border-b border-dark-outline-variant"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-gutter-xl">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-2xl flex flex-col gap-2">
            <span className="font-label text-label-md text-sky-blue uppercase tracking-wider">
              Urban Coverage
            </span>
            <h2 className="font-display text-display-md-mobile md:text-display-md text-off-white text-balance">
              Six core infrastructure domains modeled in CivicFix AI
            </h2>
          </div>
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 font-label text-label-lg text-teal-accent hover:text-sky-blue self-start transition-colors duration-state-change"
          >
            <span>Filter by category in Dashboard</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-lg">
          {INFRASTRUCTURE_CATEGORIES.map((category, idx) => {
            const Icon = category.icon;
            return (
              <motion.div
                key={category.name}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.35, delay: idx * 0.04, ease: [0.2, 0, 0, 1] }}
              >
                <Link
                  to={`/dashboard?category=${encodeURIComponent(category.name)}`}
                  className="group relative rounded-lg overflow-hidden border border-dark-outline-variant hover:border-teal-accent transition-all duration-state-change hover:-translate-y-1 aspect-[4/3] block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-accent"
                >
                  <img
                    src={category.image}
                    alt={category.landingAlt}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-midnight-navy via-midnight-navy/55 to-transparent" />
                  <div className="absolute bottom-0 inset-x-0 p-5 flex flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 font-display text-title-lg text-off-white">
                        <Icon className="w-5 h-5 text-teal-accent" aria-hidden="true" />
                        {category.name}
                      </span>
                      <span className="font-mono text-mono-sm text-sky-blue">
                        {category.openCount} demo
                      </span>
                    </div>
                    <p className="font-body text-body-sm text-dark-on-surface-variant">
                      {category.landingDescription}
                    </p>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </motion.section>
  );
}
