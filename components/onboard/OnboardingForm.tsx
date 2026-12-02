"use client";

import { ArrowRight } from "lucide-react";
import { Alert, Button } from "@/components/ui";
import type { OnboardingInput } from "@/lib/features/onboarding";
import { AboutYouStep } from "./steps/AboutYouStep";
import { InterestsStep } from "./steps/InterestsStep";
import { StageStep } from "./steps/StageStep";
import { useOnboardingForm, type FieldErrors } from "./steps/useOnboardingForm";

/** Summary of every field error, shown above the form after a failed submit. */
function ErrorSummary({ errors }: { errors: FieldErrors }) {
  const messages = Object.values(errors);
  if (messages.length === 0) return null;
  return (
    <Alert title="Please fix these before continuing">
      <ul className="list-disc pl-4">
        {messages.map((msg) => (
          <li key={msg}>{msg}</li>
        ))}
      </ul>
    </Alert>
  );
}

export interface OnboardingFormProps {
  initial: OnboardingInput;
  onSubmit: (value: OnboardingInput) => void;
}

/** Profile form for new students. Validates with the shared zod schema. */
export function OnboardingForm({ initial, onSubmit }: OnboardingFormProps) {
  const { form, errors, set, submit } = useOnboardingForm(initial, onSubmit);

  return (
    <form onSubmit={submit} noValidate className="space-y-6">
      <ErrorSummary errors={errors} />
      <AboutYouStep form={form} errors={errors} set={set} />
      <StageStep form={form} errors={errors} set={set} />
      <InterestsStep form={form} set={set} />
      <Button type="submit" size="lg">
        Save & start my Test Drive
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Button>
    </form>
  );
}
