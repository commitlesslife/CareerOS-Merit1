"use client";

import { useId, type Dispatch, type SetStateAction } from "react";
import { LoaderCircle, Send } from "lucide-react";
import { SpeakButton } from "@/components/SpeakButton";
import { appendTranscript } from "@/components/speech/appendTranscript";
import { VoiceInput } from "@/components/VoiceInput";
import { Alert, Badge, Button } from "@/components/ui";
import type { VivaGrade } from "@/lib/features/proof/schemas";
import type { SpeechLang } from "@/lib/language";
import type { VivaQuestion } from "./useViva";

const MAX_ANSWER = 1500;

const VERDICT_BADGE: Record<VivaGrade["verdict"], "emerald" | "amber" | "rose"> = {
  pass: "emerald",
  partial: "amber",
  fail: "rose",
};

/** Skill and file badges, the question (with read-aloud) and its code snippet. */
export function VivaQuestionCard({ question }: { question: VivaQuestion }) {
  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="teal">Tests: {question.skill}</Badge>
        <Badge variant="outline">{question.file}</Badge>
      </div>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h3 id="viva-question" className="text-lg font-semibold text-ink-100">
          {question.question}
        </h3>
        <SpeakButton text={question.question} lang="en-IN" label="Ask me aloud" />
      </div>
      {question.snippet ? (
        <pre className="max-h-64 overflow-auto rounded-xl bg-ink-100 p-4 font-mono text-xs leading-relaxed text-ink-950">
          <code>{question.snippet}</code>
        </pre>
      ) : null}
    </>
  );
}

export interface VivaAnswerFormProps {
  answer: string;
  onAnswerChange: Dispatch<SetStateAction<string>>;
  onSubmit: () => void;
  loading: boolean;
  error: string | null;
  speechLang: SpeechLang;
}

/** Typed or dictated answer with a submit button that shows grading progress. */
export function VivaAnswerForm({
  answer,
  onAnswerChange,
  onSubmit,
  loading,
  error,
  speechLang,
}: VivaAnswerFormProps) {
  const answerId = useId();
  return (
    <div className="space-y-3">
      <label htmlFor={answerId} className="text-sm font-medium text-ink-200">
        Your answer — speak it like you would to an interviewer
      </label>
      <textarea
        id={answerId}
        rows={4}
        maxLength={MAX_ANSWER}
        value={answer}
        disabled={loading}
        onChange={(e) => onAnswerChange(e.target.value)}
        className="w-full rounded-xl border border-ink-700 bg-paper p-3 text-sm text-ink-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
      />
      <div className="flex flex-wrap gap-2">
        <Button onClick={onSubmit} disabled={loading || !answer.trim()}>
          {loading ? (
            <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Send className="h-4 w-4" aria-hidden="true" />
          )}
          {loading ? "Verifier is grading…" : "Submit answer"}
        </Button>
        <VoiceInput
          lang={speechLang}
          disabled={loading}
          onTranscript={(t) => onAnswerChange((prev) => appendTranscript(prev, t, MAX_ANSWER))}
        />
      </div>
      {error ? <Alert>{error}</Alert> : null}
    </div>
  );
}

interface VivaGradeCardProps {
  grade: VivaGrade;
  isLast: boolean;
  onNext: () => void;
}

/** The Verifier's verdict, feedback and tip, with a button to move on. */
export function VivaGradeCard({ grade, isLast, onNext }: VivaGradeCardProps) {
  return (
    <div
      aria-live="polite"
      className="space-y-3 rounded-xl border border-ink-700 bg-ink-900/60 p-4"
    >
      <div className="flex items-center gap-2">
        <Badge variant={VERDICT_BADGE[grade.verdict]}>
          {grade.verdict.toUpperCase()} · {grade.score}/100
        </Badge>
      </div>
      <p className="text-sm text-ink-200">{grade.feedback}</p>
      <p className="text-sm text-brand-200">
        <strong>Tip:</strong> {grade.tip}
      </p>
      <Button onClick={onNext}>{isLast ? "Finish viva" : "Next question"}</Button>
    </div>
  );
}
