import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle, Progress } from "@/components/ui";
import type { Readiness } from "@/lib/features/base-camp/readiness";

/** The readiness score and the weighted parts it is made of, each linking to where to improve it. */
export function ReadinessCard({ readiness }: { readiness: Readiness }) {
  return (
    <Card className="h-fit">
      <CardHeader>
        <CardTitle>Career readiness</CardTitle>
        <p className="text-xs text-ink-400">A progress signal, not a job guarantee.</p>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="font-display text-4xl text-ink-50">
          {readiness.score}
          <span className="ml-1 font-sans text-base text-ink-400">/ 100</span>
        </p>
        <ul className="space-y-2.5">
          {readiness.parts.map((part) => (
            <li key={part.id}>
              <p className="mb-1 flex items-baseline justify-between gap-2 text-xs">
                <Link
                  href={part.href}
                  className="min-w-0 truncate text-ink-300 underline-offset-2 hover:text-brand-300 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
                >
                  <span className="font-medium text-ink-100">{part.label}</span> · {part.detail}
                </Link>
                <span className="shrink-0 font-mono text-ink-400">{part.weight}%</span>
              </p>
              <Progress value={part.value * 100} label={part.label} hideLabel />
            </li>
          ))}
        </ul>
        <p className="text-xs text-ink-400">Percentages show how much each part counts.</p>
      </CardContent>
    </Card>
  );
}
