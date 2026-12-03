"use client";

import { mergeChoices, type QuizResult } from "@/lib/features/interest-quiz";
import { INTEREST_OPTIONS, STRENGTH_OPTIONS, SUBJECT_OPTIONS } from "@/lib/features/onboarding";
import { ChipField } from "../ChipField";
import { InterestQuiz } from "../InterestQuiz";
import type { OnboardingFormState } from "./useOnboardingForm";

/** Step 3: interests, strengths and favourite subjects, all tap-to-select, with an optional quiz. */
export function InterestsStep({ wizard }: { wizard: OnboardingFormState }) {
  const { form, set, errors } = wizard;
  const applyQuiz = (result: QuizResult) => {
    set("interests", mergeChoices(form.interests, result.interests));
    set("strengths", mergeChoices(form.strengths, result.strengths));
    set("favouriteSubjects", mergeChoices(form.favouriteSubjects, result.subjects));
  };
  return (
    <div className="space-y-6">
      <InterestQuiz onApply={applyQuiz} />
      <ChipField
        legend="Interests"
        hint="What do you enjoy, even when nobody asks you to? Pick at least one."
        options={INTEREST_OPTIONS}
        value={form.interests}
        onChange={(v) => set("interests", v)}
      />
      {errors.interests ? <p className="text-sm text-rose-300">{errors.interests}</p> : null}
      <ChipField
        legend="Strengths"
        hint="What do friends or teachers say you're good at?"
        options={STRENGTH_OPTIONS}
        value={form.strengths}
        onChange={(v) => set("strengths", v)}
      />
      <ChipField
        legend="Favourite subjects"
        options={SUBJECT_OPTIONS}
        value={form.favouriteSubjects}
        onChange={(v) => set("favouriteSubjects", v)}
      />
    </div>
  );
}
