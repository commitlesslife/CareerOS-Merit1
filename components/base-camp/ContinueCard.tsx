import { ArrowRight, Flag } from "lucide-react";
import { Card, CardContent, LinkButton, Progress } from "@/components/ui";
import type { BaseCampSummary } from "@/lib/features/base-camp/summary";
import { CHAPTERS, chapterNumber } from "@/lib/journey";

/** Where the student is on the route and the one place to go next. */
export function ContinueCard({ summary }: { summary: BaseCampSummary }) {
  const chapter = CHAPTERS[summary.nextChapter];
  return (
    <Card className="lg:col-span-2">
      <CardContent className="space-y-5 pt-6">
        <Progress value={summary.percent} label="Your journey" />
        {chapter ? (
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-mono text-xs text-marigold-600">
                Up next · Chapter {chapterNumber(summary.nextChapter)}
              </p>
              <p className="mt-1 font-display text-2xl text-ink-50">{chapter.question}</p>
            </div>
            <LinkButton href={chapter.href}>
              Continue to {chapter.label}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </LinkButton>
          </div>
        ) : (
          <p className="font-display text-2xl text-ink-50">
            Every chapter done. Your agents keep it moving each week.
          </p>
        )}
        {summary.milestone ? (
          <div className="flex gap-2 border-t border-ink-800 pt-4 text-sm text-ink-300">
            <Flag className="mt-0.5 h-4 w-4 shrink-0 text-brand-400" aria-hidden="true" />
            <p>
              Next milestone: <span className="text-ink-100">{summary.milestone.title}</span>{" "}
              <span className="font-mono text-xs whitespace-nowrap text-ink-400">
                · due {summary.milestone.dueDate}
              </span>
            </p>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
