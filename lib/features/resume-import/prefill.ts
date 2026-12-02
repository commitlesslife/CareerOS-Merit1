import {
  BOARDS,
  COLLEGE_YEARS,
  composeBranch,
  DEGREES,
  EMPTY_STAGE_DETAILS,
  GRADUATE_PATHS,
  INDIAN_STATES,
  INTER_STREAMS,
  INTER_YEARS,
  type StageDetails,
} from "@/lib/features/onboarding-catalog";
import {
  INTEREST_OPTIONS,
  STRENGTH_OPTIONS,
  SUBJECT_OPTIONS,
  type OnboardingInput,
} from "@/lib/features/onboarding";
import { GITHUB_USERNAME_PATTERN } from "@/lib/github-files";
import type { ResumeExtract } from "./schemas";

/** The option as the form spells it, or "" when the value is not one of the options. */
export function matchOption(value: string, options: readonly string[]): string {
  const wanted = value.trim().toLowerCase();
  return options.find((o) => o.toLowerCase() === wanted) ?? "";
}

/** Keeps only values that are real chips in the form, without duplicates. */
function pickKnown(values: readonly string[], options: readonly string[]): string[] {
  return [...new Set(values.map((v) => matchOption(v, options)).filter(Boolean))];
}

/** Maps the extracted course and year onto the stage pick-lists. */
function stageDetails(x: ResumeExtract): StageDetails {
  const course = x.course.trim();
  const specialisation = x.specialisation.trim();
  switch (x.educationLevel) {
    case "class10":
      return { ...EMPTY_STAGE_DETAILS, board: matchOption(course, BOARDS) };
    case "intermediate":
      return {
        ...EMPTY_STAGE_DETAILS,
        stream: matchOption(course, INTER_STREAMS),
        year: matchOption(x.year, INTER_YEARS),
      };
    case "undergrad":
      return {
        ...EMPTY_STAGE_DETAILS,
        degree: matchOption(course, DEGREES) || course,
        specialisation,
        year: matchOption(x.year, COLLEGE_YEARS),
      };
    case "graduate":
      return {
        ...EMPTY_STAGE_DETAILS,
        degree: matchOption(course, GRADUATE_PATHS) || course,
        specialisation,
      };
  }
}

const hasValue = (v: unknown) => (Array.isArray(v) ? v.length > 0 : v !== "");

/** Drops empty answers so an import never wipes what the student already typed. */
function withoutEmpty(answers: Partial<OnboardingInput>): Partial<OnboardingInput> {
  return Object.fromEntries(
    Object.entries(answers).filter(([, v]) => hasValue(v))
  ) as Partial<OnboardingInput>;
}

/** Turns what the model read from a resume into safe, form-shaped answers. */
export function toOnboardingPrefill(x: ResumeExtract): Partial<OnboardingInput> {
  const github = x.githubUsername.trim();
  return withoutEmpty({
    name: x.name.trim(),
    educationLevel: x.educationLevel,
    branch: composeBranch(x.educationLevel, stageDetails(x)),
    college: x.college.trim(),
    city: x.city.trim(),
    state: matchOption(x.state, INDIAN_STATES),
    interests: pickKnown(x.interests, INTEREST_OPTIONS),
    strengths: pickKnown(x.strengths, STRENGTH_OPTIONS),
    favouriteSubjects: pickKnown(x.favouriteSubjects, SUBJECT_OPTIONS),
    githubUsername: GITHUB_USERNAME_PATTERN.test(github) ? github : "",
    goals: x.goals.trim(),
  });
}
