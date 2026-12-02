import { Badge, Card, CardContent, CardHeader, CardTitle } from "@/components/ui";
import type { GapReport } from "@/lib/types";

export interface PreviousGapReportsProps {
  reports: GapReport[];
}

/** Compact list of earlier Gap Compiler reports with their Hireability scores. */
export function PreviousGapReports({ reports }: PreviousGapReportsProps) {
  if (reports.length === 0) return null;
  return (
    <Card>
      <CardHeader>
        <CardTitle>Previous reports</CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="space-y-2">
          {reports.map((r) => (
            <li key={r.id} className="flex flex-wrap items-center gap-2 text-sm text-ink-200">
              <Badge variant="teal">{r.hireabilityScore}/100</Badge>
              {r.targetRole}
              {r.company ? <span className="text-ink-400">· {r.company}</span> : null}
              <span className="text-xs text-ink-400">
                {new Date(r.createdAt).toLocaleDateString("en-IN")}
              </span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
