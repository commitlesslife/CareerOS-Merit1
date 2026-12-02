import { z } from "zod";
import { GITHUB_USERNAME_PATTERN } from "@/lib/github-files";
import { StudentProfileSchema } from "@/lib/schemas";
import type { EducationLevel } from "@/lib/types";

/** Fields captured by the onboarding form (validated before saving). */
export const OnboardingSchema = StudentProfileSchema.pick({
  name: true,
  age: true,
  educationLevel: true,
  branch: true,
  college: true,
  city: true,
  state: true,
  language: true,
  interests: true,
  strengths: true,
  favouriteSubjects: true,
  goals: true,
  githubUsername: true,
}).extend({
  name: z.string().trim().min(1, "Please tell us your name").max(80),
  age: z.number().int().min(10, "Age must be at least 10").max(60, "Age must be 60 or less"),
  interests: z.array(z.string().max(60)).min(1, "Pick at least one interest").max(10),
  githubUsername: z
    .string()
    .trim()
    .max(39)
    .refine(
      (v) => v === "" || GITHUB_USERNAME_PATTERN.test(v),
      "That doesn't look like a GitHub username"
    ),
});

export type OnboardingInput = z.infer<typeof OnboardingSchema>;

export const STAGE_OPTIONS: { value: EducationLevel; label: string; hint: string }[] = [
  { value: "class10", label: "Finished Class 10", hint: "Choosing a stream" },
  { value: "intermediate", label: "Intermediate / 11–12", hint: "Choosing a degree" },
  { value: "undergrad", label: "In college", hint: "Skills, projects, internships" },
  { value: "graduate", label: "Graduate / working", hint: "Next move or reskilling" },
];

export const INTEREST_OPTIONS = [
  "Biology",
  "Coding",
  "Drawing & art",
  "Maths puzzles",
  "Business",
  "Helping people",
  "Debating",
  "Building things",
  "Science experiments",
  "Writing",
  "Games",
  "Money & finance",
];

export const STRENGTH_OPTIONS = [
  "Patient",
  "Curious",
  "Creative",
  "Logical thinking",
  "Good with people",
  "Calm under pressure",
  "Detail-oriented",
  "Leadership",
];

export const SUBJECT_OPTIONS = [
  "Mathematics",
  "Physics",
  "Chemistry",
  "Biology",
  "Computer Science",
  "English",
  "Social Studies",
  "Economics",
  "Art",
];
