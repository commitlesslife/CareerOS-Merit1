import { ArrowRight } from "lucide-react";
import { Badge, Button } from "@/components/ui";
import type { InterviewAnswer } from "@/lib/features/interview/records";
import { scoreTone } from "@/lib/features/interview/session";

export interface FeedbackPanelProps {
  answer: InterviewAnswer;
  isLast: boolean;
  onNext: () => void;
}

function PointList({ title, points }: { title: string; points: string[] }) {
  if (points.length === 0) return null;
  return (
    <div>
      <h4 className="text-sm font-semibold text-ink-100">{title}</h4>
      <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-ink-300">
        {points.map((p) => (
          <li key={p}>{p}</li>
        ))}
      </ul>
    </div>
  );
}

/** The Coach's verdict on one answer: score, what worked, what to change, and a model outline. */
export function FeedbackPanel({ answer, isLast, onNext }: FeedbackPanelProps) {
  return (
    <div
      aria-live="polite"
      className="space-y-4 rounded-xl border border-ink-700 bg-ink-900/60 p-4"
    >
      <Badge variant={scoreTone(answer.score)}>Score {answer.score}/10</Badge>
      <PointList title="What worked" points={answer.strengths} />
      <PointList title="Make it stronger" points={answer.improvements} />
      <div>
        <h4 className="text-sm font-semibold text-ink-100">A strong answer would sound like</h4>
        <p className="mt-1 text-sm leading-relaxed text-brand-200">{answer.modelAnswer}</p>
      </div>
      <Button onClick={onNext}>
        {isLast ? "See my summary" : "Next question"}
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Button>
    </div>
  );
}
