"use client";

import { useId, useState } from "react";
import { LoaderCircle, Send } from "lucide-react";
import { VoiceInput } from "@/components/VoiceInput";
import {
  Alert,
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Progress,
} from "@/components/ui";
import type { SpeechLang } from "@/lib/language";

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
  const [ownAnswer, setOwnAnswer] = useState("");
  const textareaId = useId();
  const questionId = useId();

  const submitOwn = () => {
    const trimmed = ownAnswer.trim();
    if (!trimmed) return;
    onAnswer(trimmed);
    setOwnAnswer("");
  };

  return (
    <Card aria-busy={loading}>
      <CardHeader>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="teal">{roleTitle}</Badge>
          <Badge variant="outline">
            Round {round} of {totalRounds}
          </Badge>
        </div>
        <CardTitle className="text-xl">{scenario.title}</CardTitle>
        <p className="text-sm text-ink-400">{scenario.setting}</p>
        <Progress
          value={round - 1}
          max={totalRounds}
          label="Simulation progress"
          className="mt-2"
        />
      </CardHeader>
      <CardContent className="space-y-5">
        {round === 1 ? (
          <p className="rounded-xl border border-ink-800 bg-ink-900/60 p-4 text-sm leading-relaxed text-ink-200">
            {scenario.briefing}
          </p>
        ) : null}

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

        <div role="group" aria-labelledby={questionId} className="grid gap-3">
          {step.options.map((option, i) => (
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

        <div className="rounded-xl border border-ink-800 p-4">
          <label htmlFor={textareaId} className="text-sm font-medium text-ink-200">
            Or answer in your own words — explaining <em>why</em> tells us more about you
          </label>
          <textarea
            id={textareaId}
            value={ownAnswer}
            onChange={(e) => setOwnAnswer(e.target.value)}
            maxLength={600}
            rows={3}
            disabled={loading}
            className="mt-2 w-full rounded-xl border border-ink-700 bg-paper p-3 text-sm text-ink-100 placeholder:text-ink-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
            placeholder="I would first..."
          />
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Button onClick={submitOwn} disabled={loading || !ownAnswer.trim()}>
              <Send className="h-4 w-4" aria-hidden="true" />
              Submit my answer
            </Button>
            <VoiceInput
              lang={speechLang}
              disabled={loading}
              onTranscript={(text) =>
                setOwnAnswer((prev) => `${prev} ${text}`.trim().slice(0, 600))
              }
            />
            <Button variant="ghost" onClick={onQuit} disabled={loading} className="ml-auto">
              Quit drive
            </Button>
          </div>
        </div>

        {loading ? (
          <p role="status" className="flex items-center gap-2 text-sm text-ink-300">
            <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
            {round === totalRounds
              ? "Explorer is analysing your instincts…"
              : "The situation is unfolding…"}
          </p>
        ) : null}
        {error ? <Alert>{error}</Alert> : null}
      </CardContent>
    </Card>
  );
}
