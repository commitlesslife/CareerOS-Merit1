import Link from "next/link";
import type { ReactNode } from "react";
import { Badge, Card, CardContent, CardHeader, CardTitle } from "@/components/ui";
import type { BaseCampSummary } from "@/lib/features/base-camp/summary";
import { deadlineLabel, deadlineTone } from "@/lib/features/tracker/pipeline";

function Stat({ label, value, href }: { label: string; value: ReactNode; href: string }) {
  return (
    <Link
      href={href}
      className="block rounded-2xl border border-ink-800 bg-surface p-4 transition-[transform,border-color] duration-(--duration-fast) ease-standard hover:-translate-y-0.5 hover:border-ink-600 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
    >
      <span className="block text-xs text-ink-400">{label}</span>
      <span className="mt-1 block font-display text-2xl text-ink-50">{value}</span>
    </Link>
  );
}

/** Three numbers worth checking daily, each linking to where it is handled. */
export function GlanceStats({ summary }: { summary: BaseCampSummary }) {
  const { interview, pendingApprovals, verifiedSkills } = summary;
  return (
    <div className="grid gap-3 sm:grid-cols-3 lg:col-span-3">
      <Stat
        label="Latest mock interview"
        value={interview ? `${interview.score}/10` : "Not yet"}
        href="/interview"
      />
      <Stat label="Approvals waiting for you" value={pendingApprovals} href="/agent" />
      <Stat label="Verified skills" value={verifiedSkills} href="/proof" />
    </div>
  );
}

/** Applications due in the next two weeks, soonest first. */
export function DeadlinesCard({ summary }: { summary: BaseCampSummary }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Due soon</CardTitle>
      </CardHeader>
      <CardContent>
        {summary.deadlines.length === 0 ? (
          <p className="text-sm text-ink-400">
            Nothing due in the next two weeks.{" "}
            <Link href="/agent" className="text-brand-300 underline-offset-2 hover:underline">
              Track an application
            </Link>
          </p>
        ) : (
          <ul className="space-y-2">
            {summary.deadlines.map(({ app, days }) => (
              <li key={app.id} className="flex items-center justify-between gap-3 text-sm">
                <span className="min-w-0 truncate text-ink-100">{app.title}</span>
                <Badge variant={deadlineTone(days)}>{deadlineLabel(days)}</Badge>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
