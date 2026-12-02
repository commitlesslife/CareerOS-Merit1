import { z } from "zod";
import { asData } from "@/lib/ai-helpers";
import { StudentProfileSchema } from "@/lib/schemas";
import type { EducationLevel, SkillNode, StudentProfile } from "@/lib/types";

/**
 * Compact, privacy-minimal slice of the student profile that the client sends
 * to AI routes. Keeping requests small improves latency and limits exposure.
 */
export const ProfileBriefSchema = StudentProfileSchema.pick({
  name: true,
  age: true,
  educationLevel: true,
  branch: true,
  city: true,
  state: true,
  language: true,
  interests: true,
  strengths: true,
  favouriteSubjects: true,
  goals: true,
}).extend({
  testDriveHighlights: z.array(z.string().max(300)).max(5).default([]),
});

export type ProfileBrief = z.infer<typeof ProfileBriefSchema>;

export const EDUCATION_LABELS: Record<EducationLevel, string> = {
  class10: "Completed Class 10",
  intermediate: "Intermediate / Class 11–12",
  undergrad: "Undergraduate (college)",
  graduate: "Graduate / working professional",
};

/** Builds the brief sent to AI routes from the full client-side profile. */
export function toProfileBrief(profile: StudentProfile): ProfileBrief {
  return {
    name: profile.name,
    age: profile.age,
    educationLevel: profile.educationLevel,
    branch: profile.branch,
    city: profile.city,
    state: profile.state,
    language: profile.language,
    interests: profile.interests.slice(0, 15),
    strengths: profile.strengths.slice(0, 15),
    favouriteSubjects: profile.favouriteSubjects.slice(0, 15),
    goals: profile.goals,
    testDriveHighlights: profile.testDriveResults
      .slice(0, 5)
      .map((r) => `${r.role}: instinct score ${r.instinctScore}/100 — ${r.summary}`.slice(0, 300)),
  };
}

/** Formats a profile brief as a delimited, untrusted data block for prompts. */
export function formatProfileBrief(brief: ProfileBrief): string {
  const list = (items: string[]) => (items.length > 0 ? items.join(", ") : "not shared yet");
  const lines = [
    `Name: ${brief.name || "Student"}`,
    `Age: ${brief.age}`,
    `Stage: ${EDUCATION_LABELS[brief.educationLevel]}${brief.branch ? ` (${brief.branch})` : ""}`,
    `Location: ${[brief.city, brief.state].filter(Boolean).join(", ") || "India"}`,
    `Interests: ${list(brief.interests)}`,
    `Strengths: ${list(brief.strengths)}`,
    `Favourite subjects: ${list(brief.favouriteSubjects)}`,
    `Goals / worries: ${brief.goals || "not shared yet"}`,
  ];
  if (brief.testDriveHighlights.length > 0) {
    lines.push(`Career Test Drive results: ${brief.testDriveHighlights.join(" | ")}`);
  }
  return asData("student_profile", lines.join("\n"));
}

/** Formats the student's skills, marking verified ones. */
export function formatSkills(skills: Pick<SkillNode, "name" | "level" | "verified">[]): string {
  if (skills.length === 0) return "Skills: none recorded yet";
  const lines = skills.map(
    (s) => `- ${s.name}: ${s.level}/100 (${s.verified ? "VERIFIED" : "self-reported"})`
  );
  return `Skills:\n${lines.join("\n")}`;
}
