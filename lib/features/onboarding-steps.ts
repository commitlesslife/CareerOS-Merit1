import { OnboardingSchema, type OnboardingInput } from "./onboarding";

export type FieldErrors = Partial<Record<keyof OnboardingInput, string>>;

interface IssueLike {
  path: PropertyKey[];
  message: string;
}

/** One screen of the onboarding flow and the fields it is responsible for. */
export interface OnboardingStep {
  id: string;
  label: string;
  title: string;
  fields: readonly (keyof OnboardingInput)[];
}

export const ONBOARDING_STEPS: readonly OnboardingStep[] = [
  {
    id: "about",
    label: "About you",
    title: "First, a little about you",
    fields: ["name", "age", "state", "city", "language"],
  },
  {
    id: "stage",
    label: "Where you are",
    title: "Where are you in your studies?",
    fields: ["educationLevel", "branch", "college"],
  },
  {
    id: "interests",
    label: "What you enjoy",
    title: "What do you enjoy and do well?",
    fields: ["interests", "strengths", "favouriteSubjects"],
  },
  {
    id: "goal",
    label: "Your goal",
    title: "What would you like CareerOS to help with?",
    fields: ["goals", "githubUsername"],
  },
];

/** First validation message per top-level field, in issue order. */
export function fieldErrorsFrom(issues: readonly IssueLike[]): FieldErrors {
  const next: FieldErrors = {};
  for (const issue of issues) {
    const key = issue.path[0] as keyof OnboardingInput | undefined;
    if (key && !next[key]) next[key] = issue.message;
  }
  return next;
}

/** Errors for just one step, so a student is only stopped by what is on screen. */
export function stepErrors(form: OnboardingInput, stepIndex: number): FieldErrors {
  const parsed = OnboardingSchema.safeParse(form);
  if (parsed.success) return {};
  const fields = new Set<PropertyKey>(ONBOARDING_STEPS[stepIndex]?.fields ?? []);
  return fieldErrorsFrom(parsed.error.issues.filter((i) => fields.has(i.path[0] ?? "")));
}

/** Index of the first step that has an error, or -1 when the whole form is valid. */
export function firstInvalidStep(form: OnboardingInput): number {
  return ONBOARDING_STEPS.findIndex((_, i) => Object.keys(stepErrors(form, i)).length > 0);
}
