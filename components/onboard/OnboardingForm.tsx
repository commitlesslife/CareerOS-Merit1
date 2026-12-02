"use client";

import type { ReactNode } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Alert, Button, Card, CardContent, CardHeader, CardTitle } from "@/components/ui";
import type { OnboardingInput } from "@/lib/features/onboarding";
import { ONBOARDING_STEPS } from "@/lib/features/onboarding-steps";
import { AboutYouStep } from "./steps/AboutYouStep";
import { GoalStep } from "./steps/GoalStep";
import { InterestsStep } from "./steps/InterestsStep";
import { StageStep } from "./steps/StageStep";
import { StepProgress } from "./steps/StepProgress";
import {
  useOnboardingForm,
  type FieldErrors,
  type OnboardingFormState,
} from "./steps/useOnboardingForm";

/** Summary of the current step's errors, shown above it after a blocked Continue. */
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

function CurrentStep({ wizard }: { wizard: OnboardingFormState }) {
  switch (ONBOARDING_STEPS[wizard.step]?.id) {
    case "stage":
      return <StageStep wizard={wizard} />;
    case "interests":
      return <InterestsStep wizard={wizard} />;
    case "goal":
      return <GoalStep wizard={wizard} />;
    default:
      return <AboutYouStep wizard={wizard} />;
  }
}

function StepNavigation({ wizard }: { wizard: OnboardingFormState }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <Button type="button" variant="ghost" onClick={wizard.back} disabled={wizard.step === 0}>
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back
      </Button>
      <Button type="submit" size="lg">
        {wizard.isLastStep ? "Save & start my Test Drive" : "Continue"}
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Button>
    </div>
  );
}

export interface OnboardingFormProps {
  initial: OnboardingInput;
  onSubmit: (value: OnboardingInput) => void;
  /** Optional slot above the first step, e.g. "Fill from my resume". */
  renderHelper?: (prefill: OnboardingFormState["prefill"]) => ReactNode;
}

/** Four-step guided profile for new students. Each step validates before moving on. */
export function OnboardingForm({ initial, onSubmit, renderHelper }: OnboardingFormProps) {
  const wizard = useOnboardingForm(initial, onSubmit);
  const step = ONBOARDING_STEPS[wizard.step];

  return (
    <form onSubmit={wizard.submit} noValidate className="space-y-6">
      <StepProgress current={wizard.step} />
      {wizard.step === 0 ? renderHelper?.(wizard.prefill) : null}
      <ErrorSummary errors={wizard.errors} />
      <Card>
        <CardHeader>
          <CardTitle>{step?.title}</CardTitle>
        </CardHeader>
        <CardContent>
          <CurrentStep wizard={wizard} />
        </CardContent>
      </Card>
      <StepNavigation wizard={wizard} />
    </form>
  );
}
