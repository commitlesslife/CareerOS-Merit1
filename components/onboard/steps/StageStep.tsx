"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui";
import { STAGE_OPTIONS, type OnboardingInput } from "@/lib/features/onboarding";
import type { StepProps } from "./AboutYouStep";
import { TextField } from "./TextField";
import { isCollegeStage } from "./useOnboardingForm";

type EducationLevel = OnboardingInput["educationLevel"];

/** Field copy for school students versus college students. */
const STAGE_COPY = {
  school: {
    branchLabel: "Board / stream",
    branchPlaceholder: "e.g. SSC, CBSE, MPC",
    institution: "School",
  },
  college: {
    branchLabel: "Degree & branch",
    branchPlaceholder: "e.g. B.Tech CSE, 3rd year",
    institution: "College",
  },
} as const;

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

/** Step 2: education stage, then the course and institution fields that fit it. */
export function StageStep({ form, errors, set }: StepProps) {
  const college = isCollegeStage(form.educationLevel);
  const copy = STAGE_COPY[college ? "college" : "school"];
  return (
    <Card>
      <CardHeader>
        <CardTitle>Where are you right now?</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <StagePicker
          value={form.educationLevel}
          onChange={(level) => set("educationLevel", level)}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            label={copy.branchLabel}
            value={form.branch}
            maxLength={120}
            placeholder={copy.branchPlaceholder}
            onChange={(e) => set("branch", e.target.value)}
          />
          <TextField
            label={
              <>
                {copy.institution} <span className="text-ink-400">(optional)</span>
              </>
            }
            value={form.college}
            maxLength={160}
            onChange={(e) => set("college", e.target.value)}
          />
          {college ? (
            <TextField
              label={
                <>
                  GitHub username <span className="text-ink-400">(for Proof-of-Work)</span>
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
      </CardContent>
    </Card>
  );
}
