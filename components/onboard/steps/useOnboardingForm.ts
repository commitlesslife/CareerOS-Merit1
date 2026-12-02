"use client";

import { useState, type FormEvent } from "react";
import { OnboardingSchema, type OnboardingInput } from "@/lib/features/onboarding";

export type FieldErrors = Partial<Record<keyof OnboardingInput, string>>;

/** Updates one field of the onboarding form. */
export type SetField = <K extends keyof OnboardingInput>(key: K, value: OnboardingInput[K]) => void;

interface IssueLike {
  path: PropertyKey[];
  message: string;
}

/** First validation message per top-level field, in issue order. */
export function fieldErrorsFrom(issues: readonly IssueLike[]): FieldErrors {
  const next: FieldErrors = {};
  for (const issue of issues) {
    const key = issue.path[0] as keyof OnboardingInput | undefined;
    if (key && !next[key]) next[key] = issue.message;
  }
  return next;
}

/** Whether the stage is college-level, which changes copy and shows the GitHub field. */
export function isCollegeStage(level: OnboardingInput["educationLevel"]): boolean {
  return level === "undergrad" || level === "graduate";
}

/** Form state for onboarding: field updates plus zod validation on submit. */
export function useOnboardingForm(
  initial: OnboardingInput,
  onSubmit: (value: OnboardingInput) => void
) {
  const [form, setForm] = useState<OnboardingInput>(initial);
  const [errors, setErrors] = useState<FieldErrors>({});

  const set: SetField = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const parsed = OnboardingSchema.safeParse(form);
    if (!parsed.success) {
      setErrors(fieldErrorsFrom(parsed.error.issues));
      return;
    }
    setErrors({});
    onSubmit(parsed.data);
  };

  return { form, errors, set, submit };
}
