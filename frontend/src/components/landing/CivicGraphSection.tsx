import { useState, type KeyboardEvent } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, ChevronDown } from "lucide-react";
import { CIVIC_GRAPH_NODES, type CivicGraphNodeId } from "../../data/civicfixData";

export function CivicGraphSection() {
  const [selectedNodeId, setSelectedNodeId] = useState<CivicGraphNodeId>("root-cause");
  const [evidenceExpanded, setEvidenceExpanded] = useState(false);

  const selectedNode = CIVIC_GRAPH_NODES[selectedNodeId];

  const handleKeyDown = (nodeId: CivicGraphNodeId) => (e: KeyboardEvent<SVGGElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setSelectedNodeId(nodeId);
    }
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.45, ease: [0.2, 0, 0, 1] }}
      className="py-16 sm:py-20 border-b border-dark-outline-variant bg-dark-surface-container-low"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-gutter-xl">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-2xl flex flex-col gap-2">
            <span className="font-label text-label-md text-teal-accent uppercase tracking-wider">
              Interactive CivicGraph AI
            </span>
            <h2 className="font-display text-display-md-mobile md:text-display-md text-off-white text-balance">
              See how isolated complaints reveal systemic root causes
            </h2>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-dark-surface border border-dark-outline-variant font-mono text-mono-sm text-dark-on-surface-variant self-start">
            Simulated Demo Graph
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
          {/* Interactive Node-Link Graph */}
          <div className="lg:col-span-7 bg-midnight-navy border border-dark-outline-variant rounded-lg p-5 sm:p-6 flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between gap-2">
              <span className="font-label text-label-md text-dark-on-surface-variant">
                Click any node to inspect causal link
              </span>
              <span className="font-mono text-mono-sm text-teal-accent">Ward 4 · Demo Telemetry</span>
            </div>

            <div className="relative py-4">
              <svg
                className="w-full h-56 sm:h-64"
                viewBox="0 0 600 260"
                aria-label="CivicGraph AI root-cause network diagram"
              >
                {/* Animated Connections */}
                <line
                  x1="120"
                  y1="50"
                  x2="320"
                  y2="130"
                  stroke="#14B8A6"
                  strokeWidth="2"
                  className="network-line-animated"
                />
                <line
                  x1="120"
                  y1="130"
                  x2="320"
                  y2="130"
                  stroke="#14B8A6"
                  strokeWidth="2"
                  className="network-line-animated"
                />
                <line
                  x1="120"
                  y1="210"
                  x2="320"
                  y2="130"
                  stroke="#38BDF8"
                  strokeWidth="2"
                  className="network-line-animated"
                />
                <line
                  x1="320"
                  y1="130"
                  x2="500"
                  y2="130"
                  stroke="#38BDF8"
                  strokeWidth="2.5"
                  className="network-line-animated"
                />

                {/* Symptom Node 1 */}
                <motion.g
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setSelectedNodeId("symptom-1")}
                  onKeyDown={handleKeyDown("symptom-1")}
                  tabIndex={0}
                  role="button"
                  aria-pressed={selectedNodeId === "symptom-1"}
                  aria-label="Inspect Drainage Pooling report"
                  className="cursor-pointer focus:outline-none"
                >
                  <rect
                    x="20"
                    y="28"
                    width="160"
                    height="44"
                    rx="8"
                    fill={selectedNodeId === "symptom-1" ? "#163554" : "#0F2942"}
                    stroke={selectedNodeId === "symptom-1" ? "#38BDF8" : "#14B8A6"}
                    strokeWidth={selectedNodeId === "symptom-1" ? 2.5 : 1.5}
                  />
                  <text
                    x="100"
                    y="55"
                    textAnchor="middle"
                    fill="#F8FAFC"
                    fontFamily="Inter, sans-serif"
                    fontSize="12"
                    fontWeight="600"
                  >
                    Elm Blvd Pooling
                  </text>
                </motion.g>

                {/* Symptom Node 2 */}
                <motion.g
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setSelectedNodeId("symptom-2")}
                  onKeyDown={handleKeyDown("symptom-2")}
                  tabIndex={0}
                  role="button"
                  aria-pressed={selectedNodeId === "symptom-2"}
                  aria-label="Inspect Road Sub-base Crack report"
                  className="cursor-pointer focus:outline-none"
                >
                  <rect
                    x="20"
                    y="108"
                    width="160"
                    height="44"
                    rx="8"
                    fill={selectedNodeId === "symptom-2" ? "#163554" : "#0F2942"}
                    stroke={selectedNodeId === "symptom-2" ? "#38BDF8" : "#14B8A6"}
                    strokeWidth={selectedNodeId === "symptom-2" ? 2.5 : 1.5}
                  />
                  <text
                    x="100"
                    y="135"
                    textAnchor="middle"
                    fill="#F8FAFC"
                    fontFamily="Inter, sans-serif"
                    fontSize="12"
                    fontWeight="600"
                  >
                    14th St Asphalt Crack
                  </text>
                </motion.g>

                {/* Symptom Node 3 */}
                <motion.g
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setSelectedNodeId("symptom-3")}
                  onKeyDown={handleKeyDown("symptom-3")}
                  tabIndex={0}
                  role="button"
                  aria-pressed={selectedNodeId === "symptom-3"}
                  aria-label="Inspect Metro Gate Seepage report"
                  className="cursor-pointer focus:outline-none"
                >
                  <rect
                    x="20"
                    y="188"
                    width="160"
                    height="44"
                    rx="8"
                    fill={selectedNodeId === "symptom-3" ? "#163554" : "#0F2942"}
                    stroke={selectedNodeId === "symptom-3" ? "#14B8A6" : "#38BDF8"}
                    strokeWidth={selectedNodeId === "symptom-3" ? 2.5 : 1.5}
                  />
                  <text
                    x="100"
                    y="215"
                    textAnchor="middle"
                    fill="#F8FAFC"
                    fontFamily="Inter, sans-serif"
                    fontSize="12"
                    fontWeight="600"
                  >
                    Metro Gate Seepage
                  </text>
                </motion.g>

                {/* Root Cause Hub */}
                <motion.g
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setSelectedNodeId("root-cause")}
                  onKeyDown={handleKeyDown("root-cause")}
                  tabIndex={0}
                  role="button"
                  aria-pressed={selectedNodeId === "root-cause"}
                  aria-label="Inspect Culvert D-14 Root Cause"
                  className="cursor-pointer focus:outline-none"
                >
                  <rect
                    x="250"
                    y="96"
                    width="145"
                    height="68"
                    rx="12"
                    fill="#115E59"
                    stroke={selectedNodeId === "root-cause" ? "#38BDF8" : "#14B8A6"}
                    strokeWidth={selectedNodeId === "root-cause" ? 2.5 : 2}
                  />
                  <text
                    x="322"
                    y="125"
                    textAnchor="middle"
                    fill="#CCFBF1"
                    fontFamily="Space Grotesk, sans-serif"
                    fontSize="13"
                    fontWeight="700"
                  >
                    Culvert #D-14
                  </text>
                  <text
                    x="322"
                    y="145"
                    textAnchor="middle"
                    fill="#F8FAFC"
                    fontFamily="Inter, sans-serif"
                    fontSize="11"
                  >
                    Root Cause (Demo)
                  </text>
                </motion.g>

                {/* Resolution Action */}
                <motion.g
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setSelectedNodeId("resolution")}
                  onKeyDown={handleKeyDown("resolution")}
                  tabIndex={0}
                  role="button"
                  aria-pressed={selectedNodeId === "resolution"}
                  aria-label="Inspect Hydro-Jetting Dispatch"
                  className="cursor-pointer focus:outline-none"
                >
                  <rect
                    x="435"
                    y="98"
                    width="145"
                    height="64"
                    rx="10"
                    fill={selectedNodeId === "resolution" ? "#163554" : "#0F2942"}
                    stroke={selectedNodeId === "resolution" ? "#14B8A6" : "#38BDF8"}
                    strokeWidth={selectedNodeId === "resolution" ? 2.5 : 1.5}
                  />
                  <text
                    x="507"
                    y="126"
                    textAnchor="middle"
                    fill="#38BDF8"
                    fontFamily="Space Grotesk, sans-serif"
                    fontSize="13"
                    fontWeight="700"
                  >
                    Single Dispatch
                  </text>
                  <text
                    x="507"
                    y="145"
                    textAnchor="middle"
                    fill="#CBD5E1"
                    fontFamily="Inter, sans-serif"
                    fontSize="11"
                  >
                    Hydro-Jet Crew
                  </text>
                </motion.g>
              </svg>
            </div>
          </div>

          {/* Live Graph Inspector Panel */}
          <div className="lg:col-span-5 bg-dark-surface border border-dark-outline-variant rounded-lg p-6 flex flex-col justify-between gap-5">
            <AnimatePresence mode="wait">
              <motion.div
                key={selectedNode.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18, ease: [0.2, 0, 0, 1] }}
                className="flex flex-col gap-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-1 rounded-full bg-dark-secondary-container text-dark-on-secondary-container font-label text-label-sm">
                    {selectedNode.tag}
                  </span>
                  <span className="font-mono text-mono-sm text-sky-blue">Demo Scenario</span>
                </div>
                <h3 className="font-display text-headline-md text-off-white">
                  {selectedNode.title}
                </h3>
                <p className="font-body text-body-md text-dark-on-surface-variant text-pretty">
                  {selectedNode.desc}
                </p>
              </motion.div>
            </AnimatePresence>

            <div className="pt-4 border-t border-dark-outline-variant flex flex-col gap-3">
              <button
                type="button"
                aria-expanded={evidenceExpanded}
                onClick={() => setEvidenceExpanded((prev) => !prev)}
                className="inline-flex items-center justify-between w-full px-3 py-2 rounded bg-midnight-navy border border-dark-outline-variant text-left font-label text-label-md text-off-white hover:border-teal-accent transition-colors duration-state-change"
              >
                <span>Expand Linked Incident Evidence</span>
                <ChevronDown
                  className={`w-4 h-4 text-teal-accent transition-transform duration-state-change ${
                    evidenceExpanded ? "rotate-180" : ""
                  }`}
                  aria-hidden="true"
                />
              </button>

              <AnimatePresence>
                {evidenceExpanded && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
                    className="overflow-hidden"
                  >
                    <div className="rounded bg-midnight-navy/80 border border-dark-outline-variant p-3 text-body-sm text-dark-on-surface-variant">
                      <p>
                        <strong className="text-off-white">Linked Reports (Simulated):</strong>{" "}
                        {selectedNode.evidence}
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="flex items-center justify-between gap-3">
                <span className="font-body text-body-sm text-dark-on-surface-variant">
                  Simulated Demo Scenario
                </span>
                <Link
                  to="/dashboard"
                  className="inline-flex items-center gap-1.5 font-label text-label-md text-teal-accent hover:text-sky-blue transition-colors duration-state-change"
                >
                  <span>Inspect in Dashboard</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
