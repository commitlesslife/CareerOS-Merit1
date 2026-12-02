"use client";

import { useState } from "react";
import { useApiAction } from "@/lib/client/useApiAction";
import type {
  ProofRequest,
  ProofResponse,
  RepoAudit,
  VivaGrade,
} from "@/lib/features/proof/schemas";

export type VivaQuestion = RepoAudit["vivaQuestions"][number];

/** Viva progress: current question, typed answer, grades so far, and submit/next actions. */
export function useViva(questions: VivaQuestion[], onComplete: (scores: number[]) => void) {
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [grades, setGrades] = useState<VivaGrade[]>([]);
  const api = useApiAction<ProofRequest, ProofResponse>("/api/proof");

  const question = questions[index];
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

  return {
    index,
    question,
    grade: grades[index],
    isLast,
    answer,
    setAnswer,
    submit,
    next,
    loading: api.loading,
    error: api.error,
  };
}
