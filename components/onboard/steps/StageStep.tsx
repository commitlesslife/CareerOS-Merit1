"use client";

import { STAGE_OPTIONS } from "@/lib/features/onboarding";
import { StageDetailsFields } from "./StageDetailsFields";
import { TextField } from "./TextField";
import { isCollegeStage, type OnboardingFormState } from "./useOnboardingForm";

type EducationLevel = OnboardingFormState["form"]["educationLevel"];

interface StagePickerProps {
  value: EducationLevel;
  onChange: (level: EducationLevel) => void;
}

/** Card-style buttons for the student's current education stage. */
function StagePicker({ value, onChange }: StagePickerProps) {
  return (
    <fieldset>
      <legend className="sr-only">Education stage</legend>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {STAGE_OPTIONS.map((stage) => (
          <button
            key={stage.value}
            type="button"
            aria-pressed={value === stage.value}
            onClick={() => onChange(stage.value)}
            className={`rounded-2xl border p-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 cursor-pointer ${
              value === stage.value
                ? "border-brand-400 bg-brand-500/10"
                : "border-ink-700 hover:border-ink-500"
            }`}
          >
            <span className="block text-sm font-semibold text-ink-100">{stage.label}</span>
            <span className="mt-0.5 block text-xs text-ink-400">{stage.hint}</span>
          </button>
        ))}
      </div>
    </fieldset>
  );
}

/** Step 2: the stage, then only the pick-lists that fit it, then the institution. */
export function StageStep({ wizard }: { wizard: OnboardingFormState }) {
  const { form, set } = wizard;
  const institution = isCollegeStage(form.educationLevel) ? "College" : "School";
  return (
    <div className="space-y-5">
      <StagePicker value={form.educationLevel} onChange={wizard.setStage} />
      <div className="grid gap-4 sm:grid-cols-3">
        <StageDetailsFields level={form.educationLevel} wizard={wizard} />
      </div>
      <TextField
        label={
          <>
            {institution} <span className="text-ink-400">(optional)</span>
          </>
        }
        value={form.college}
        maxLength={160}
        onChange={(e) => set("college", e.target.value)}
      />
      {form.branch ? (
        <p className="text-xs text-ink-400" aria-live="polite">
          Saved as: <span className="text-ink-200">{form.branch}</span>
        </p>
      ) : null}
    </div>
  );
}
