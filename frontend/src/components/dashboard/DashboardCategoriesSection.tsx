import { motion } from "motion/react";
import {
  INFRASTRUCTURE_CATEGORIES,
  type InfrastructureCategoryName,
} from "../../data/civicfixData";

interface DashboardCategoriesSectionProps {
  selectedCategory: InfrastructureCategoryName | null;
  onSelectCategory: (category: InfrastructureCategoryName | null) => void;
}

export function DashboardCategoriesSection({
  selectedCategory,
  onSelectCategory,
}: DashboardCategoriesSectionProps) {
  return (
    <section id="categories" className="flex flex-col gap-gutter-md scroll-mt-20">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h2 className="font-display text-title-lg text-light-on-surface">
            Infrastructure Categories
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Click a photographic domain card to filter complaints and map markers.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="font-label text-label-md text-light-secondary">
            {selectedCategory ? `Filtered by: ${selectedCategory}` : "Showing all 6 domains"}
          </span>
          {selectedCategory && (
            <button
              type="button"
              onClick={() => onSelectCategory(null)}
              className="font-label text-label-md text-light-on-surface-variant hover:text-light-on-surface underline"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md items-stretch">
        {INFRASTRUCTURE_CATEGORIES.map((category) => {
          const Icon = category.icon;
          const isSelected = selectedCategory === category.name;

          return (
            <motion.button
              key={category.name}
              type="button"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.99 }}
              aria-pressed={isSelected}
              onClick={() => onSelectCategory(isSelected ? null : category.name)}
              className={`group relative h-36 rounded-md overflow-hidden border transition-all duration-state-change text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-accent ${
                isSelected
                  ? "border-teal-accent ring-2 ring-teal-accent"
                  : "border-light-outline-variant hover:border-teal-accent"
              }`}
            >
              <img
                src={category.image}
                alt={category.dashboardAlt}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-midnight-navy via-midnight-navy/60 to-midnight-navy/20" />
              <div className="absolute inset-0 p-4 flex flex-col justify-between">
                <div className="flex items-center justify-between gap-2">
                  <div className="w-8 h-8 rounded bg-dark-surface/80 text-teal-accent flex items-center justify-center">
                    <Icon className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-dark-surface/85 text-off-white font-mono text-mono-sm tabular-nums">
                    {category.openCount} demo
                  </span>
                </div>
                <div>
                  <h3 className="font-display text-title-md text-off-white">{category.name}</h3>
                  <p className="font-body text-body-sm text-dark-on-surface-variant">
                    {category.dashboardSubtitle}
                  </p>
                </div>
              </div>
            </motion.button>
          );
        })}
      </div>
    </section>
  );
}
