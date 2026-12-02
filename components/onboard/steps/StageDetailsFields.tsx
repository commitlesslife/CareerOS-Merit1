"use client";

import {
  BOARDS,
  COLLEGE_YEARS,
  DEGREES,
  ENGINEERING_BRANCHES,
  GRADUATE_PATHS,
  INTER_STREAMS,
  INTER_YEARS,
  needsEngineeringBranch,
} from "@/lib/features/onboarding-catalog";
import { SelectField } from "./SelectField";
import { TextField } from "./TextField";
import type { OnboardingFormState } from "./useOnboardingForm";

type Wizard = Pick<OnboardingFormState, "details" | "setDetail">;

function SchoolFields({ wizard }: { wizard: Wizard }) {
  return (
    <SelectField
      label="Board"
      value={wizard.details.board}
      options={BOARDS}
      onChange={(v) => wizard.setDetail("board", v)}
    />
  );
}

function IntermediateFields({ wizard }: { wizard: Wizard }) {
  return (
    <>
      <SelectField
        label="Stream"
        value={wizard.details.stream}
        options={INTER_STREAMS}
        onChange={(v) => wizard.setDetail("stream", v)}
      />
      <SelectField
        label="Year"
        value={wizard.details.year}
        options={INTER_YEARS}
        onChange={(v) => wizard.setDetail("year", v)}
      />
    </>
  );
}

function CollegeFields({ wizard }: { wizard: Wizard }) {
  const { degree, specialisation, year } = wizard.details;
  return (
    <>
      <SelectField
        label="Degree"
        value={degree}
        options={DEGREES}
        onChange={(v) => wizard.setDetail("degree", v)}
      />
      {needsEngineeringBranch(degree) ? (
        <SelectField
          label="Branch"
          value={specialisation}
          options={ENGINEERING_BRANCHES}
          onChange={(v) => wizard.setDetail("specialisation", v)}
        />
      ) : (
        <TextField
          label="Subject or specialisation"
          value={specialisation}
          maxLength={60}
          placeholder="e.g. Physics, Accounting"
          onChange={(e) => wizard.setDetail("specialisation", e.target.value)}
        />
      )}
      <SelectField
        label="Year"
        value={year}
        options={COLLEGE_YEARS}
        onChange={(v) => wizard.setDetail("year", v)}
      />
    </>
  );
}

function GraduateFields({ wizard }: { wizard: Wizard }) {
  return (
    <>
      <SelectField
        label="Now doing"
        value={wizard.details.degree}
        options={GRADUATE_PATHS}
        onChange={(v) => wizard.setDetail("degree", v)}
      />
      <TextField
        label="Field"
        value={wizard.details.specialisation}
        maxLength={60}
        placeholder="e.g. Data Science, Marketing"
        onChange={(e) => wizard.setDetail("specialisation", e.target.value)}
      />
    </>
  );
}

/** The follow-up pick-lists that fit the chosen stage (board, stream and year, or degree, branch and year). */
export function StageDetailsFields({
  level,
  wizard,
}: {
  level: OnboardingFormState["form"]["educationLevel"];
  wizard: Wizard;
}) {
  switch (level) {
    case "class10":
      return <SchoolFields wizard={wizard} />;
    case "intermediate":
      return <IntermediateFields wizard={wizard} />;
    case "undergrad":
      return <CollegeFields wizard={wizard} />;
    case "graduate":
      return <GraduateFields wizard={wizard} />;
  }
}
