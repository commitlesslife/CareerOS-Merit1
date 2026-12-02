"use client";

import { LoaderCircle } from "lucide-react";
import { Badge, CardHeader, CardTitle, Progress } from "@/components/ui";
import type { SimulationPlayerProps, SimulationStep } from "../SimulationPlayer";

type HeaderProps = Pick<SimulationPlayerProps, "roleTitle" | "scenario" | "round" | "totalRounds">;

/** Role and round badges, scenario title and the round progress bar. */
export function SimulationHeader({ roleTitle, scenario, round, totalRounds }: HeaderProps) {
  return (
    <CardHeader>
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="teal">{roleTitle}</Badge>
        <Badge variant="outline">
          Round {round} of {totalRounds}
        </Badge>
      </div>
      <CardTitle className="text-xl">{scenario.title}</CardTitle>
      <p className="text-sm text-ink-400">{scenario.setting}</p>
      <Progress value={round - 1} max={totalRounds} label="Simulation progress" className="mt-2" />
    </CardHeader>
  );
}

/** The latest reaction, the situation and the question, announced as they change. */
export function SituationPrompt({
  step,
  questionId,
}: {
  step: SimulationStep;
  questionId: string;
}) {
  return (
    <div aria-live="polite" className="space-y-3">
      {step.reaction ? (
        <p className="rounded-xl border-l-4 border-amber-400/70 bg-amber-500/10 p-3 text-sm text-amber-100">
          {step.reaction}
        </p>
      ) : null}
      <p className="text-base leading-relaxed text-ink-100">{step.situation}</p>
      <h3 id={questionId} className="text-lg font-semibold text-brand-200">
        {step.question}
      </h3>
    </div>
  );
}

interface AnswerOptionsProps {
  options: string[];
  round: number;
  questionId: string;
  loading: boolean;
  onAnswer: (answer: string) => void;
}

/** Lettered multiple-choice answers, grouped under the question. */
export function AnswerOptions({
  options,
  round,
  questionId,
  loading,
  onAnswer,
}: AnswerOptionsProps) {
  return (
    <div role="group" aria-labelledby={questionId} className="grid gap-3">
      {options.map((option, i) => (
        <button
          key={`${round}-${i}`}
          type="button"
          disabled={loading}
          onClick={() => onAnswer(option)}
          className="flex gap-3 rounded-xl border border-ink-700 bg-surface p-4 text-left text-sm text-ink-100 transition-colors hover:border-brand-500/60 hover:bg-brand-500/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 disabled:opacity-50 cursor-pointer"
        >
          <span
            aria-hidden="true"
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-ink-800 font-mono text-xs text-brand-300"
          >
            {String.fromCharCode(65 + i)}
          </span>
          <span>{option}</span>
        </button>
      ))}
    </div>
  );
}

/** Spinner line while the next round (or the final analysis) is generated. */
export function SimulationLoading({ finalRound }: { finalRound: boolean }) {
  return (
    <p role="status" className="flex items-center gap-2 text-sm text-ink-300">
      <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
      {finalRound ? "Explorer is analysing your instincts…" : "The situation is unfolding…"}
    </p>
  );
}
