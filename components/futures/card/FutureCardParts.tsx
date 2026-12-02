import { Check } from "lucide-react";
import { Badge, Button } from "@/components/ui";
import type { ParallelFuture, RiskLevel } from "@/lib/types";

const RISK_BADGE: Record<RiskLevel, { label: string; variant: "emerald" | "amber" | "rose" }> = {
  low: { label: "Low risk", variant: "emerald" },
  medium: { label: "Medium risk", variant: "amber" },
  high: { label: "High risk", variant: "rose" },
};

interface FutureProps {
  future: ParallelFuture;
}

/** Fit score, risk level and (when chosen) a "your path" marker. */
export function FutureBadges({ future, chosen }: FutureProps & { chosen: boolean }) {
  const risk = RISK_BADGE[future.riskLevel];
  return (
    <div className="flex flex-wrap items-center gap-2">
      {typeof future.fitScore === "number" ? (
        <Badge variant="teal">{future.fitScore}% fit</Badge>
      ) : null}
      <Badge variant={risk.variant}>{risk.label}</Badge>
      {chosen ? <Badge variant="emerald">Your chosen path</Badge> : null}
    </div>
  );
}

/** The four headline numbers: cost, salary, years to earning and exams. */
export function FutureFacts({ future }: FutureProps) {
  const facts: [label: string, value: string | number][] = [
    ["Education cost", future.estimatedCostInr],
    ["Starting salary", future.salaryRangeInr],
    ["Years to first salary", future.yearsToEarning],
    ["Key exams", future.keyExams.join(", ") || "None"],
  ];
  return (
    <dl className="grid grid-cols-2 gap-3 text-sm">
      {facts.map(([label, value]) => (
        <div key={label} className="rounded-xl bg-ink-900/70 p-3">
          <dt className="text-xs text-ink-400">{label}</dt>
          <dd className="mt-0.5 font-medium text-ink-100">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Age-by-age milestones, when the future has a timeline. */
export function FutureTimeline({ future }: FutureProps) {
  if (!future.timeline || future.timeline.length === 0) return null;
  return (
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
  );
}

interface PointListProps {
  title: string;
  tone: string;
  items?: string[];
}

function PointList({ title, tone, items }: PointListProps) {
  return (
    <div>
      <h4 className={`text-xs font-semibold ${tone}`}>{title}</h4>
      <ul className="mt-1 list-disc space-y-1 pl-4 text-sm text-ink-300">
        {items?.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}

/** Pros and cons side by side, when either is present. */
export function ProsAndCons({ future }: FutureProps) {
  if (!future.pros && !future.cons) return null;
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <PointList title="Pros" tone="text-emerald-300" items={future.pros} />
      <PointList title="Cons" tone="text-amber-300" items={future.cons} />
    </div>
  );
}

interface ChooseButtonProps {
  title: string;
  chosen: boolean;
  onChoose: () => void;
}

/** Picks this future as the student's path; disabled once chosen. */
export function ChooseButton({ title, chosen, onChoose }: ChooseButtonProps) {
  return (
    <Button
      className="mt-auto"
      variant={chosen ? "secondary" : "primary"}
      onClick={onChoose}
      disabled={chosen}
      aria-label={chosen ? `${title} is your chosen path` : `Choose ${title} as my path`}
    >
      {chosen ? <Check className="h-4 w-4" aria-hidden="true" /> : null}
      {chosen ? "Chosen" : "Choose this path"}
    </Button>
  );
}
