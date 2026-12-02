import { RotateCcw } from "lucide-react";
import { Badge, Button } from "@/components/ui";
import { sessionScore, type InterviewAnswer } from "@/lib/features/interview/records";
import { scoreTone } from "@/lib/features/interview/session";

export interface InterviewSummaryProps {
  targetRole: string;
  answers: InterviewAnswer[];
  onRestart: () => void;
}

/** End-of-interview recap: the average score and how each answer landed. */
export function InterviewSummary({ targetRole, answers, onRestart }: InterviewSummaryProps) {
  const average = sessionScore({ answers });
  const weakest = [...answers].sort((a, b) => a.score - b.score)[0];

  return (
    <section aria-labelledby="interview-summary" className="space-y-4" aria-live="polite">
      <h3 id="interview-summary" className="text-lg font-semibold text-ink-100">
        {targetRole} mock interview: {average}/10 average
      </h3>
      <ol className="space-y-2">
        {answers.map((a, i) => (
          <li
            key={`${i}-${a.question}`}
            className="flex items-start justify-between gap-3 rounded-xl border border-ink-800 p-3 text-sm"
          >
            <span className="text-ink-200">{a.question}</span>
            <Badge variant={scoreTone(a.score)}>{a.score}/10</Badge>
          </li>
        ))}
      </ol>
      {weakest ? (
        <p className="text-sm text-ink-300">
          Practise next:{" "}
          <span className="text-ink-100">{weakest.improvements[0] ?? weakest.question}</span>
        </p>
      ) : null}
      <Button variant="outline" onClick={onRestart}>
        <RotateCcw className="h-4 w-4" aria-hidden="true" />
        Practise again
      </Button>
    </section>
  );
}
