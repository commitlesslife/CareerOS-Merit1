"use client";

import { useId } from "react";
import { GOAL_OPTIONS, goalLines, toggleGoal } from "@/lib/features/onboarding-catalog";
import { TextField } from "./TextField";
import { isCollegeStage, type OnboardingFormState } from "./useOnboardingForm";

/** Step 4: pick goals (or write your own), and link GitHub if in college. */
export function GoalStep({ wizard }: { wizard: OnboardingFormState }) {
  const { form, set, errors } = wizard;
  const goalsId = useId();
  const chosen = goalLines(form.goals);
  return (
    <div className="space-y-5">
      <fieldset>
        <legend className="text-sm font-medium text-ink-100">
          Pick what matters most right now
        </legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {GOAL_OPTIONS[form.educationLevel].map((goal) => (
            <button
              key={goal}
              type="button"
              aria-pressed={chosen.includes(goal)}
              onClick={() => set("goals", toggleGoal(form.goals, goal))}
              className={`rounded-full border px-3.5 py-1.5 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 cursor-pointer ${
                chosen.includes(goal)
                  ? "border-brand-400 bg-brand-500/20 text-brand-100"
                  : "border-ink-700 text-ink-200 hover:border-ink-500"
              }`}
            >
              {goal}
            </button>
          ))}
        </div>
      </fieldset>
      <div>
        <label htmlFor={goalsId} className="text-sm font-medium text-ink-100">
          Anything else? Dreams, goals or worries <span className="text-ink-400">(optional)</span>
        </label>
        <textarea
          id={goalsId}
          rows={3}
          maxLength={1000}
          value={form.goals}
          onChange={(e) => set("goals", e.target.value)}
          placeholder="e.g. My parents want me to do MBBS, but I love drawing…"
          className="mt-1.5 w-full rounded-xl border border-ink-700 bg-paper p-3 text-sm text-ink-100 placeholder:text-ink-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
        />
      </div>
      {isCollegeStage(form.educationLevel) ? (
        <TextField
          label={
            <>
              GitHub username <span className="text-ink-400">(optional, for Proof of Work)</span>
            </>
          }
          value={form.githubUsername}
          maxLength={39}
          autoComplete="off"
          spellCheck={false}
          aria-invalid={Boolean(errors.githubUsername)}
          onChange={(e) => set("githubUsername", e.target.value)}
        />
      ) : null}
    </div>
  );
}
