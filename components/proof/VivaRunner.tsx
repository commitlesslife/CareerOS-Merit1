"use client";

import { useId, useState } from "react";
import { LoaderCircle, Send } from "lucide-react";
import { SpeakButton } from "@/components/SpeakButton";
import { VoiceInput } from "@/components/VoiceInput";
import { Alert, Badge, Button, Progress } from "@/components/ui";
import { useApiAction } from "@/lib/client/useApiAction";
import type {
  ProofRequest,
  ProofResponse,
  RepoAudit,
  VivaGrade,
} from "@/lib/features/proof/schemas";
import type { SpeechLang } from "@/lib/language";

const VERDICT_BADGE: Record<VivaGrade["verdict"], "emerald" | "amber" | "rose"> = {
  pass: "emerald",
  partial: "amber",
  fail: "rose",
};

export interface VivaRunnerProps {
  questions: RepoAudit["vivaQuestions"];
  speechLang: SpeechLang;
  onComplete: (scores: number[]) => void;
}

/** Runs the oral exam: one question at a time, spoken or typed answers, graded by AI. */
export function VivaRunner({ questions, speechLang, onComplete }: VivaRunnerProps) {
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [grades, setGrades] = useState<VivaGrade[]>([]);
  const api = useApiAction<ProofRequest, ProofResponse>("/api/proof");
  const answerId = useId();

  const question = questions[index];
  const currentGrade = grades[index];
  const isLast = index === questions.length - 1;

  const submit = async () => {
    if (!question || !answer.trim()) return;
    const res = await api.run({
      action: "viva",
      question: question.question,
      file: question.file,
      snippet: question.snippet,
      answer: answer.trim(),
    });
    if (res?.kind === "viva") setGrades((g) => [...g, res.grade]);
  };

  const next = () => {
    if (isLast) {
      onComplete(grades.map((g) => g.score));
      return;
    }
    setIndex((i) => i + 1);
    setAnswer("");
    api.reset();
  };

  if (!question) return null;

  return (
    <section aria-labelledby="viva-question" className="space-y-4" aria-busy={api.loading}>
      <Progress
        value={index}
        max={questions.length}
        label={`Viva question ${index + 1} of ${questions.length}`}
      />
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

      {!currentGrade ? (
        <div className="space-y-3">
          <label htmlFor={answerId} className="text-sm font-medium text-ink-200">
            Your answer — speak it like you would to an interviewer
          </label>
          <textarea
            id={answerId}
            rows={4}
            maxLength={1500}
            value={answer}
            disabled={api.loading}
            onChange={(e) => setAnswer(e.target.value)}
            className="w-full rounded-xl border border-ink-700 bg-paper p-3 text-sm text-ink-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
          />
          <div className="flex flex-wrap gap-2">
            <Button onClick={submit} disabled={api.loading || !answer.trim()}>
              {api.loading ? (
                <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Send className="h-4 w-4" aria-hidden="true" />
              )}
              {api.loading ? "Verifier is grading…" : "Submit answer"}
            </Button>
            <VoiceInput
              lang={speechLang}
              disabled={api.loading}
              onTranscript={(t) => setAnswer((prev) => `${prev} ${t}`.trim().slice(0, 1500))}
            />
          </div>
          {api.error ? <Alert>{api.error}</Alert> : null}
        </div>
      ) : (
        <div
          aria-live="polite"
          className="space-y-3 rounded-xl border border-ink-700 bg-ink-900/60 p-4"
        >
          <div className="flex items-center gap-2">
            <Badge variant={VERDICT_BADGE[currentGrade.verdict]}>
              {currentGrade.verdict.toUpperCase()} · {currentGrade.score}/100
            </Badge>
          </div>
          <p className="text-sm text-ink-200">{currentGrade.feedback}</p>
          <p className="text-sm text-brand-200">
            <strong>Tip:</strong> {currentGrade.tip}
          </p>
          <Button onClick={next}>{isLast ? "Finish viva" : "Next question"}</Button>
        </div>
      )}
    </section>
  );
}
