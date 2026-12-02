import { Check } from "lucide-react";
import { Button } from "@/components/ui";
import type { Analysis } from "./GapReportParts";

export interface SprintPlanProps {
  weeks: Analysis["sprintWeeks"];
  addedToRoadmap: boolean;
  onAddToRoadmap: () => void;
}

/** The 4-week sprint, with a one-click "add to roadmap". */
export function SprintPlan({ weeks, addedToRoadmap, onAddToRoadmap }: SprintPlanProps) {
  return (
    <section aria-labelledby="sprint-heading" className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="sprint-heading" className="text-lg font-semibold text-ink-100">
          Your 4-week sprint
        </h2>
        <Button
          onClick={onAddToRoadmap}
          disabled={addedToRoadmap}
          variant={addedToRoadmap ? "secondary" : "primary"}
        >
          {addedToRoadmap ? <Check className="h-4 w-4" aria-hidden="true" /> : null}
          {addedToRoadmap ? "Added to roadmap" : "Add sprint to my roadmap"}
        </Button>
      </div>
      <ol className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {weeks.map((w) => (
          <li key={w.week} className="rounded-2xl border border-ink-800 bg-surface p-4">
            <p className="font-mono text-xs text-brand-300">Week {w.week}</p>
            <h3 className="mt-1 text-sm font-semibold text-ink-100">{w.focus}</h3>
            <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-ink-300">
              {w.tasks.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-emerald-200">
              <strong>Ship:</strong> {w.deliverable}
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}
