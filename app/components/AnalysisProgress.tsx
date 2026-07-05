import { CheckIcon } from "./icons";

interface AnalysisProgressProps {
  steps: string[];
  visibleSteps: number;
}

export function AnalysisProgress({ steps, visibleSteps }: AnalysisProgressProps) {
  return (
    <div className="max-w-sm mb-10">
      <div
        className="rounded-xl p-6"
        style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
      >
        <p className="text-xs uppercase tracking-widest mb-5" style={{ color: "var(--muted)" }}>
          In progress
        </p>
        <div className="space-y-4">
          {steps.slice(0, visibleSteps).map((step, i) => {
            const done = i < visibleSteps - 1;
            return (
              <div key={i} className="animate-step flex items-center gap-3">
                <div className="w-5 h-5 flex items-center justify-center shrink-0">
                  {done ? (
                    <CheckIcon color="var(--accent)" />
                  ) : (
                    <span
                      className="w-1.5 h-1.5 rounded-full animate-pulse-dot"
                      style={{ background: "var(--ink)" }}
                    />
                  )}
                </div>
                <span className="text-sm" style={{ color: done ? "var(--muted)" : "var(--ink)" }}>
                  {step}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
