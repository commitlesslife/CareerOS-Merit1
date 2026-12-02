"use client";

import { useState, type FormEvent } from "react";
import {
  composeBranch,
  EMPTY_STAGE_DETAILS,
  parseBranch,
  type StageDetails,
} from "@/lib/features/onboarding-catalog";
import { OnboardingSchema, type OnboardingInput } from "@/lib/features/onboarding";
import {
  fieldErrorsFrom,
  firstInvalidStep,
  ONBOARDING_STEPS,
  stepErrors,
  type FieldErrors,
} from "@/lib/features/onboarding-steps";

export { fieldErrorsFrom, type FieldErrors };

/** Updates one field of the onboarding form. */
export type SetField = <K extends keyof OnboardingInput>(key: K, value: OnboardingInput[K]) => void;

/** Whether the stage is college-level, which changes copy and shows the GitHub field. */
export function isCollegeStage(level: OnboardingInput["educationLevel"]): boolean {
  return level === "undergrad" || level === "graduate";
}

/** Stage pick-lists; every change rewrites the single `branch` line the app stores. */
function useStageDetails(
  initial: OnboardingInput,
  setForm: (update: (f: OnboardingInput) => OnboardingInput) => void
) {
  const [details, setDetails] = useState<StageDetails>(() =>
    parseBranch(initial.educationLevel, initial.branch)
  );

  const setDetail = (
    key: keyof StageDetails,
    value: string,
    level: OnboardingInput["educationLevel"]
  ) => {
    const next = { ...details, [key]: value };
    setDetails(next);
    setForm((f) => ({ ...f, branch: composeBranch(level, next) }));
  };

  const setStage = (level: OnboardingInput["educationLevel"]) => {
    setDetails(EMPTY_STAGE_DETAILS);
    setForm((f) => ({ ...f, educationLevel: level, branch: "" }));
  };

  const resetFrom = (value: OnboardingInput) =>
    setDetails(parseBranch(value.educationLevel, value.branch));

  return { details, setDetail, setStage, resetFrom };
}

/** Form state for the four-step onboarding: fields, stage pick-lists, step navigation and validation. */
export function useOnboardingForm(
  initial: OnboardingInput,
  onSubmit: (value: OnboardingInput) => void
) {
  const [form, setForm] = useState<OnboardingInput>(initial);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [step, setStep] = useState(0);
  const stage = useStageDetails(initial, setForm);
  const lastStep = ONBOARDING_STEPS.length - 1;

  const set: SetField = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const next = () => {
    const found = stepErrors(form, step);
    setErrors(found);
    if (Object.keys(found).length === 0) setStep((s) => Math.min(s + 1, lastStep));
  };

  const finish = () => {
    const parsed = OnboardingSchema.safeParse(form);
    if (parsed.success) return onSubmit(parsed.data);
    setErrors(fieldErrorsFrom(parsed.error.issues));
    setStep(Math.max(firstInvalidStep(form), 0));
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (step < lastStep) next();
    else finish();
  };

  /** Merges answers found elsewhere (e.g. an imported resume) and keeps the pick-lists in sync. */
  const prefill = (partial: Partial<OnboardingInput>) => {
    const merged = { ...form, ...partial };
    setForm(merged);
    stage.resetFrom(merged);
  };

  return {
    form,
    errors,
    set,
    submit,
    prefill,
    step,
    isLastStep: step === lastStep,
    back: () => {
      setErrors({});
      setStep((s) => Math.max(s - 1, 0));
    },
    details: stage.details,
    setDetail: (key: keyof StageDetails, value: string) =>
      stage.setDetail(key, value, form.educationLevel),
    setStage: stage.setStage,
  };
}

export type OnboardingFormState = ReturnType<typeof useOnboardingForm>;
