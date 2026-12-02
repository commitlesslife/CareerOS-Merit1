"use client";

import { Progress } from "@/components/ui";
import type { RepoAudit } from "@/lib/features/proof/schemas";
import type { SpeechLang } from "@/lib/language";
import { useViva } from "./viva/useViva";
import { VivaAnswerForm, VivaGradeCard, VivaQuestionCard } from "./viva/VivaParts";

export interface VivaRunnerProps {
  questions: RepoAudit["vivaQuestions"];
  speechLang: SpeechLang;
  onComplete: (scores: number[]) => void;
}

/** Runs the oral exam: one question at a time, spoken or typed answers, graded by AI. */
export function VivaRunner({ questions, speechLang, onComplete }: VivaRunnerProps) {
  const viva = useViva(questions, onComplete);
  const { question, grade } = viva;
  if (!question) return null;

  return (
    <section aria-labelledby="viva-question" className="space-y-4" aria-busy={viva.loading}>
      <Progress
        value={viva.index}
        max={questions.length}
        label={`Viva question ${viva.index + 1} of ${questions.length}`}
      />
      <VivaQuestionCard question={question} />
      {grade ? (
        <VivaGradeCard grade={grade} isLast={viva.isLast} onNext={viva.next} />
      ) : (
        <VivaAnswerForm
          answer={viva.answer}
          onAnswerChange={viva.setAnswer}
          onSubmit={viva.submit}
          loading={viva.loading}
          error={viva.error}
          speechLang={speechLang}
        />
      )}
    </section>
  );
}
