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
        <p className="font-display text-5xl text-ink-50">
          {readiness.score}
          <span className="ml-1 font-sans text-base text-ink-400">/ 100</span>
        </p>
        <ul className="space-y-3">
          {readiness.parts.map((part) => (
            <li key={part.id}>
              <Progress value={part.value * 100} label={part.label} />
              <p className="mt-1 flex justify-between gap-2 text-xs text-ink-400">
                <Link
                  href={part.href}
                  className="text-ink-300 underline-offset-2 hover:text-brand-300 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
                >
                  {part.detail}
                </Link>
                <span className="shrink-0 font-mono">{part.weight}% of score</span>
              </p>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
