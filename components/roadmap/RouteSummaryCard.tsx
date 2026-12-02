import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui";
import type { RoadmapProgress } from "@/lib/features/roadmap/milestones";

export interface RouteSummaryCardProps {
  progress: RoadmapProgress;
}

const STATS: { key: keyof Omit<RoadmapProgress, "percent">; label: string; tone: string }[] = [
  { key: "done", label: "Done", tone: "text-emerald-300" },
  { key: "missed", label: "Missed", tone: "text-rose-300" },
  { key: "total", label: "Total", tone: "text-ink-100" },
];

/** Done / missed / total milestone counts for the current route. */
export function RouteSummaryCard({ progress }: RouteSummaryCardProps) {
  return (
    <Card className="h-fit">
      <CardHeader>
        <CardTitle>Route summary</CardTitle>
      </CardHeader>
      <CardContent>
        <dl className="grid grid-cols-3 gap-3 text-center">
          {STATS.map(({ key, label, tone }) => (
            <div key={key} className="rounded-xl bg-ink-900/70 p-3">
              <dt className="text-xs text-ink-400">{label}</dt>
              <dd className={`text-2xl font-semibold ${tone}`}>{progress[key]}</dd>
            </div>
          ))}
        </dl>
      </CardContent>
    </Card>
  );
}
