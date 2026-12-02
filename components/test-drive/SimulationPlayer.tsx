"use client";

import { useId } from "react";
import { Alert, Card, CardContent } from "@/components/ui";
import type { SpeechLang } from "@/lib/language";
import { OwnAnswerBox } from "./simulation/OwnAnswerBox";
import {
  AnswerOptions,
  SimulationHeader,
  SimulationLoading,
  SituationPrompt,
} from "./simulation/SimulationParts";

export interface SimulationStep {
  reaction?: string;
  situation: string;
  question: string;
  options: string[];
}

export interface SimulationPlayerProps {
  roleTitle: string;
  scenario: { title: string; setting: string; briefing: string };
  step: SimulationStep;
  round: number;
  totalRounds: number;
  loading: boolean;
  error: string | null;
  speechLang: SpeechLang;
  onAnswer: (answer: string) => void;
  onQuit: () => void;
}

/** Interactive roleplay view: shows the situation and collects the student's decision. */
export function SimulationPlayer({
  roleTitle,
  scenario,
  step,
  round,
  totalRounds,
  loading,
  error,
  speechLang,
  onAnswer,
  onQuit,
}: SimulationPlayerProps) {
  const questionId = useId();

  return (
    <Card aria-busy={loading}>
      <SimulationHeader
        roleTitle={roleTitle}
        scenario={scenario}
        round={round}
        totalRounds={totalRounds}
      />
      <CardContent className="space-y-5">
        {round === 1 ? (
          <p className="rounded-xl border border-ink-800 bg-ink-900/60 p-4 text-sm leading-relaxed text-ink-200">
            {scenario.briefing}
          </p>
        ) : null}
        <SituationPrompt step={step} questionId={questionId} />
        <AnswerOptions
          options={step.options}
          round={round}
          questionId={questionId}
          loading={loading}
          onAnswer={onAnswer}
        />
        <OwnAnswerBox
          loading={loading}
          speechLang={speechLang}
          onAnswer={onAnswer}
          onQuit={onQuit}
        />
        {loading ? <SimulationLoading finalRound={round === totalRounds} /> : null}
        {error ? <Alert>{error}</Alert> : null}
      </CardContent>
    </Card>
  );
}
