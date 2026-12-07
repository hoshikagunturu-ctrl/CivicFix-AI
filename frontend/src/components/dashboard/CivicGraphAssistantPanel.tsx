import { useEffect, useState, type FormEvent } from "react";
import { Bot, MessageSquare, Sparkles } from "lucide-react";
import { AI_DEMO_ANSWERS, AI_DIAGNOSTIC_PROMPTS } from "../../data/civicfixData";

interface CivicGraphAssistantPanelProps {
  externalInsight: string | null;
}

const DEFAULT_INSIGHT =
  "Simulated scenario: 3 drainage complaints on Elm Blvd are grouped to one upstream issue—sediment buildup at Storm Culvert #D-14—illustrating single-crew hydro-jetting dispatch.";

export function CivicGraphAssistantPanel({
  externalInsight,
}: CivicGraphAssistantPanelProps) {
  const [queryInput, setQueryInput] = useState("");
  const [responseText, setResponseText] = useState(DEFAULT_INSIGHT);
  const [isLoading, setIsLoading] = useState(false);

  const triggerSimulatedResponse = (text: string) => {
    setIsLoading(true);
    window.setTimeout(() => {
      setResponseText(text);
      setIsLoading(false);
    }, 300);
  };

  useEffect(() => {
    if (!externalInsight) return;
    triggerSimulatedResponse(externalInsight);
  }, [externalInsight]);

  const handleChipClick = (prompt: string) => {
    setQueryInput(prompt);
    const answer = AI_DEMO_ANSWERS[prompt];
    if (answer) {
      triggerSimulatedResponse(answer);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = queryInput.trim();
    if (!trimmed) return;
    const answer =
      AI_DEMO_ANSWERS[trimmed] ||
      `Demo lookup for "${trimmed}": cross-referenced against simulated Ward 4 fixture data. No backend AI API is connected yet; submit a demo report to preview ticket intake.`;
    triggerSimulatedResponse(answer);
  };

  return (
    <aside id="ai-assistant" className="xl:col-span-5 flex flex-col gap-gutter-lg scroll-mt-20">
      <section className="bg-light-surface border border-light-outline-variant rounded-md shadow-sm overflow-hidden flex flex-col">
        <header className="px-5 py-4 bg-light-primary-container text-light-on-primary flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded bg-teal-accent text-midnight-navy flex items-center justify-center shrink-0">
              <Bot className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-display text-title-md text-light-on-primary">
                CivicGraph AI Assistant
              </h2>
              <p className="font-body text-body-sm text-light-on-primary-container">
                Root-cause triage &amp; citizen guidance (Demo)
              </p>
            </div>
          </div>
          <span className="shrink-0 whitespace-nowrap inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-teal-accent text-midnight-navy font-label text-label-sm">
            Demo Mode
          </span>
        </header>

        <div className="p-5 flex flex-col gap-gutter-md">
          {isLoading ? (
            <div
              className="bg-light-surface-container-low border border-light-outline-variant rounded p-4 flex flex-col gap-2.5 animate-pulse"
              aria-hidden="true"
            >
              <div className="h-3 w-36 bg-light-surface-container-high rounded" />
              <div className="h-3 w-full bg-light-surface-container-high rounded" />
              <div className="h-3 w-5/6 bg-light-surface-container-high rounded" />
            </div>
          ) : (
            <div className="bg-light-surface-container-low border border-light-outline-variant rounded p-4 flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-light-secondary" aria-hidden="true" />
                  <span className="font-label text-label-md text-light-secondary">
                    Simulated Root-Cause Insight
                  </span>
                </div>
                <span className="font-mono text-mono-sm text-light-outline">Demo</span>
              </div>
              <p className="font-body text-body-md text-light-on-surface text-pretty">
                {responseText}
              </p>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Sample Ward 4 Scenario
                </span>
                <span className="text-light-outline-variant">·</span>
                <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
                  Simulated Telemetry
                </span>
              </div>
            </div>
          )}

          {/* Quick Prompt Chips */}
          <div className="flex flex-col gap-2">
            <span className="font-label text-label-md text-light-on-surface-variant">
              Suggested diagnostic questions
            </span>
            <div className="flex flex-wrap gap-2">
              {AI_DIAGNOSTIC_PROMPTS.map((item) => (
                <button
                  key={item.prompt}
                  type="button"
                  onClick={() => handleChipClick(item.prompt)}
                  className="px-3 py-1.5 rounded-full border border-light-outline-variant bg-light-surface text-light-on-surface font-body text-body-sm hover:border-light-secondary hover:bg-light-surface-container-low transition-colors duration-state-change"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* AI Query Input */}
          <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-2.5 pt-2 border-t border-light-outline-variant"
          >
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">
                Ask CivicGraph AI
              </span>
              <div className="relative flex items-center">
                <span
                  aria-hidden="true"
                  className="absolute left-3 text-light-outline pointer-events-none"
                >
                  <MessageSquare className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  value={queryInput}
                  onChange={(e) => setQueryInput(e.target.value)}
                  placeholder="Describe a recurring street, water, or lighting issue..."
                  className="w-full pl-9 pr-3 py-2 rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-body text-body-md placeholder:text-light-outline focus:outline-none focus:ring-2 focus:ring-light-secondary focus:border-light-secondary transition-colors duration-state-change"
                />
              </div>
            </label>
            <div className="flex items-center justify-between gap-2">
              <span className="font-body text-body-sm text-light-on-surface-variant">
                Uses simulated Ward 4 demo data
              </span>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-gutter-sm px-4 py-2 rounded bg-light-secondary text-light-on-secondary font-label text-label-md hover:bg-success focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-secondary transition-colors duration-state-change"
              >
                <Sparkles className="w-4 h-4" aria-hidden="true" />
                <span>Diagnose</span>
              </button>
            </div>
          </form>
        </div>
      </section>
    </aside>
  );
}
