"use client";

import { useId, useState } from "react";
import { Button } from "@/components/ui";
import {
  INTEREST_TYPES,
  QUIZ_STATEMENTS,
  scoreInterestQuiz,
  type QuizResult,
} from "@/lib/features/interest-quiz";

/** The student's top interest types and a button to add what they suggest. */
function QuizOutcome({ result, onApply }: { result: QuizResult; onApply: () => void }) {
  if (result.types.length === 0) {
    return <p className="text-sm text-ink-300">Tick at least one statement to see your result.</p>;
  }
  return (
    <div className="space-y-3">
      <ul className="space-y-2">
        {result.types.map((type) => {
          const info = INTEREST_TYPES[type];
          return (
            <li key={type} className="text-sm text-ink-200">
              <span className="font-semibold text-ink-50">{info.label}</span>{" "}
              <span className="text-xs text-ink-400">({info.riasec})</span> · {info.description}
            </li>
          );
        })}
      </ul>
      <Button type="button" variant="secondary" size="sm" onClick={onApply}>
        Add {[...result.interests, ...result.strengths].slice(0, 3).join(", ")}…
      </Button>
    </div>
  );
}

/**
 * "Not sure? Take a 1-minute quiz": twelve statements based on the RIASEC interest model.
 * The result fills in interests, strengths and subjects, which the student can still edit.
 */
export function InterestQuiz({ onApply }: { onApply: (result: QuizResult) => void }) {
  const [ticked, setTicked] = useState<Set<string>>(new Set());
  const [applied, setApplied] = useState(false);
  const resultId = useId();
  const result = scoreInterestQuiz(ticked);

  const toggle = (id: string) => {
    setApplied(false);
    setTicked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <details className="rounded-2xl border border-ink-800 bg-surface/80 p-4">
      <summary className="cursor-pointer text-sm font-semibold text-ink-100">
        Not sure what you like? Take the 1-minute interest quiz
      </summary>
      <fieldset className="mt-4" aria-describedby={resultId}>
        <legend className="text-sm text-ink-300">Tick everything that sounds like you.</legend>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {QUIZ_STATEMENTS.map((s) => (
            <li key={s.id}>
              <label className="flex min-h-11 cursor-pointer items-start gap-3 rounded-xl border border-ink-800 p-3 text-sm text-ink-200 has-[:checked]:border-brand-400 has-[:checked]:bg-brand-500/10">
                <input
                  type="checkbox"
                  checked={ticked.has(s.id)}
                  onChange={() => toggle(s.id)}
                  className="mt-0.5 h-4 w-4 accent-brand-500"
                />
                {s.text}
              </label>
            </li>
          ))}
        </ul>
      </fieldset>
      <div id={resultId} aria-live="polite" className="mt-4">
        {applied ? (
          <p className="text-sm text-brand-300">Added to your answers below. Change them freely.</p>
        ) : (
          <QuizOutcome
            result={result}
            onApply={() => {
              onApply(result);
              setApplied(true);
            }}
          />
        )}
      </div>
    </details>
  );
}
