import { Check } from "lucide-react";
import { Badge, Button, Card, CardContent, CardHeader, CardTitle } from "@/components/ui";
import type { ParallelFuture, RiskLevel } from "@/lib/types";

const RISK_BADGE: Record<RiskLevel, { label: string; variant: "emerald" | "amber" | "rose" }> = {
  low: { label: "Low risk", variant: "emerald" },
  medium: { label: "Medium risk", variant: "amber" },
  high: { label: "High risk", variant: "rose" },
};

export interface FutureCardProps {
  future: ParallelFuture;
  chosen: boolean;
  onChoose: () => void;
}

/** One branch of the Parallel Futures comparison. */
export function FutureCard({ future, chosen, onChoose }: FutureCardProps) {
  const risk = RISK_BADGE[future.riskLevel];
  return (
    <Card
      className={`flex h-full flex-col ${chosen ? "border-brand-400/70 ring-1 ring-brand-400/40" : ""}`}
    >
      <CardHeader>
        <div className="flex flex-wrap items-center gap-2">
          {typeof future.fitScore === "number" ? (
            <Badge variant="teal">{future.fitScore}% fit</Badge>
          ) : null}
          <Badge variant={risk.variant}>{risk.label}</Badge>
          {chosen ? <Badge variant="emerald">Your chosen path</Badge> : null}
        </div>
        <CardTitle className="text-lg">{future.title}</CardTitle>
        <p className="text-sm text-ink-300">{future.streamOrDegree}</p>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-4">
        {future.fitReason ? <p className="text-sm text-ink-300">{future.fitReason}</p> : null}

        <dl className="grid grid-cols-2 gap-3 text-sm">
          <div className="rounded-xl bg-ink-900/70 p-3">
            <dt className="text-xs text-ink-400">Education cost</dt>
            <dd className="mt-0.5 font-medium text-ink-100">{future.estimatedCostInr}</dd>
          </div>
          <div className="rounded-xl bg-ink-900/70 p-3">
            <dt className="text-xs text-ink-400">Starting salary</dt>
            <dd className="mt-0.5 font-medium text-ink-100">{future.salaryRangeInr}</dd>
          </div>
          <div className="rounded-xl bg-ink-900/70 p-3">
            <dt className="text-xs text-ink-400">Years to first salary</dt>
            <dd className="mt-0.5 font-medium text-ink-100">{future.yearsToEarning}</dd>
          </div>
          <div className="rounded-xl bg-ink-900/70 p-3">
            <dt className="text-xs text-ink-400">Key exams</dt>
            <dd className="mt-0.5 font-medium text-ink-100">
              {future.keyExams.join(", ") || "None"}
            </dd>
          </div>
        </dl>

        {future.timeline && future.timeline.length > 0 ? (
          <section aria-label={`${future.title} timeline`}>
            <h4 className="text-xs font-semibold uppercase tracking-wide text-ink-400">Timeline</h4>
            <ol className="mt-2 space-y-2 border-l border-brand-500/30 pl-4">
              {future.timeline.map((t) => (
                <li key={`${t.age}-${t.title}`} className="text-sm text-ink-200">
                  <span className="font-mono text-brand-300">Age {t.age}</span> — {t.title}
                </li>
              ))}
            </ol>
          </section>
        ) : null}

        <blockquote className="rounded-xl border-l-4 border-brand-400/60 bg-brand-500/5 p-3 text-sm italic text-ink-200">
          {future.dayInLifeAt25}
        </blockquote>

        {future.pros || future.cons ? (
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <h4 className="text-xs font-semibold text-emerald-300">Pros</h4>
              <ul className="mt-1 list-disc space-y-1 pl-4 text-sm text-ink-300">
                {future.pros?.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="text-xs font-semibold text-amber-300">Cons</h4>
              <ul className="mt-1 list-disc space-y-1 pl-4 text-sm text-ink-300">
                {future.cons?.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </div>
          </div>
        ) : null}

        <Button
          className="mt-auto"
          variant={chosen ? "secondary" : "primary"}
          onClick={onChoose}
          disabled={chosen}
          aria-label={
            chosen ? `${future.title} is your chosen path` : `Choose ${future.title} as my path`
          }
        >
          {chosen ? <Check className="h-4 w-4" aria-hidden="true" /> : null}
          {chosen ? "Chosen" : "Choose this path"}
        </Button>
      </CardContent>
    </Card>
  );
}
