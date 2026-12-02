import { ArrowRight } from "lucide-react";
import { CHAPTERS, chapterNumber } from "@/lib/journey";
import { LinkButton } from "../ui/LinkButton";

/** "Next chapter" footer so every page hands the story to the next one. */
export function NextChapter({ index }: { index: number }) {
  if (index < 0) return null;
  const next = CHAPTERS[index + 1];
  if (!next) {
    return (
      <p className="mt-12 border-t border-ink-800 pt-6 text-center text-sm text-ink-400">
        That&apos;s the whole route — your agents keep it moving every week.
      </p>
    );
  }
  return (
    <aside
      aria-label="Next chapter"
      className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-ink-800 pt-6 sm:flex-row sm:items-center"
    >
      <div>
        <p className="font-mono text-xs text-ink-400">Next · Chapter {chapterNumber(index + 1)}</p>
        <p className="font-display text-xl text-ink-100">{next.question}</p>
      </div>
      <LinkButton href={next.href} variant="secondary">
        {next.label}
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </LinkButton>
    </aside>
  );
}
