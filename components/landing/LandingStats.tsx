import type { CSSProperties } from "react";

interface Stat {
  /** Counted up from zero as the band scrolls into view; omitted for word values. */
  count?: number;
  value?: string;
  suffix?: string;
  label: string;
}

const STATS: Stat[] = [
  { count: 8, suffix: "/8", label: "areas of the Career OS brief, all covered" },
  { count: 7, label: "AI agents that propose, while you decide" },
  { count: 3, label: "languages for students and parents: English, हिन्दी, తెలుగు" },
  { value: "₹0", label: "to start. No sign-up, and your data stays in your browser" },
];

/** The visible number, counted up by CSS; screen readers get the plain value instead. */
function StatValue({ stat }: { stat: Stat }) {
  if (stat.count === undefined) return <>{stat.value}</>;
  return (
    <>
      <span
        aria-hidden="true"
        className="count-up"
        style={{ "--count": stat.count } as CSSProperties}
      />
      <span className="sr-only">{stat.count}</span>
    </>
  );
}

/** A band of headline numbers under the hero. */
export function LandingStats() {
  return (
    <section aria-label="CareerOS in numbers" className="mx-auto max-w-6xl px-4 pb-14 sm:px-8">
      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-ink-800 bg-ink-800 lg:grid-cols-4">
        {STATS.map((stat) => (
          <div key={stat.label} className="flex flex-col-reverse gap-2 bg-surface/90 p-6">
            <dt className="text-sm leading-snug text-ink-300">{stat.label}</dt>
            <dd className="font-display text-5xl font-semibold tracking-tight text-brand-400 tabular-nums">
              <StatValue stat={stat} />
              {stat.suffix ? <span className="text-3xl text-ink-400">{stat.suffix}</span> : null}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
