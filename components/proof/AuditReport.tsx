import { Badge } from "@/components/ui";
import type { RepoAudit } from "@/lib/features/proof/schemas";

/** Displays the Verifier's code audit before the viva. */
export function AuditReport({
  audit,
  filesReviewed,
}: {
  audit: RepoAudit;
  filesReviewed: string[];
}) {
  return (
    <div className="space-y-5">
      <p className="text-sm leading-relaxed text-ink-200">{audit.summary}</p>
      {audit.stack.length > 0 ? (
        <ul className="flex flex-wrap gap-2" aria-label="Detected stack">
          {audit.stack.map((s) => (
            <li key={s}>
              <Badge variant="outline">{s}</Badge>
            </li>
          ))}
        </ul>
      ) : null}
      <section>
        <h3 className="text-sm font-semibold text-ink-100">
          Skills found in the code (not yet verified)
        </h3>
        <ul className="mt-2 space-y-2">
          {audit.skills.map((s) => (
            <li key={s.name} className="rounded-xl bg-ink-900/70 p-3 text-sm">
              <span className="font-medium text-ink-100">{s.name}</span>{" "}
              <span className="font-mono text-xs text-brand-300">{s.level}/100</span>
              <p className="mt-0.5 text-xs text-ink-300">{s.evidence}</p>
            </li>
          ))}
        </ul>
      </section>
      <div className="grid gap-4 md:grid-cols-2">
        <section className="rounded-xl border border-emerald-500/25 bg-emerald-500/5 p-4">
          <h3 className="text-sm font-semibold text-emerald-200">Strengths</h3>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-ink-200">
            {audit.strengths.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </section>
        <section className="rounded-xl border border-amber-500/25 bg-amber-500/5 p-4">
          <h3 className="text-sm font-semibold text-amber-200">Improve next</h3>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-ink-200">
            {audit.improvements.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </section>
      </div>
      <p className="text-xs text-ink-400">Files reviewed: {filesReviewed.join(", ")}</p>
    </div>
  );
}
