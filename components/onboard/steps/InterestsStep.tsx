"use client";

import { INTEREST_OPTIONS, STRENGTH_OPTIONS, SUBJECT_OPTIONS } from "@/lib/features/onboarding";
import { ChipField } from "../ChipField";
import type { OnboardingFormState } from "./useOnboardingForm";

/** Step 3: interests, strengths and favourite subjects, all tap-to-select. */
export function InterestsStep({ wizard }: { wizard: OnboardingFormState }) {
  const { form, set, errors } = wizard;
  return (
    <div className="space-y-6">
      <ChipField
        legend="Interests"
        hint="What do you enjoy, even when nobody asks you to? Pick at least one."
        options={INTEREST_OPTIONS}
        value={form.interests}
        onChange={(v) => set("interests", v)}
      />
      {errors.interests ? <p className="text-sm text-rose-400">{errors.interests}</p> : null}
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
