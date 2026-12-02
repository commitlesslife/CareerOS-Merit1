import type { StudentProfile } from "@/lib/types";

const MAX_EVIDENCE = 8;
const MAX_SKILLS = 20;

/** Skills split by whether Proof of Work verified them. Decided by our records, never by AI. */
export function splitSkills(profile: Pick<StudentProfile, "skills">) {
  const byLevel = [...profile.skills].sort((a, b) => b.level - a.level);
  return {
    verifiedSkills: byLevel
      .filter((s) => s.verified)
      .map((s) => s.name)
      .slice(0, MAX_SKILLS),
    learningSkills: byLevel
      .filter((s) => !s.verified)
      .map((s) => s.name)
      .slice(0, MAX_SKILLS),
  };
}

/** One-line education entry built from the profile, e.g. "B.Tech CSE (3rd Year), MLR Institute". */
export function formatEducation(profile: Pick<StudentProfile, "branch" | "college">): string {
  const parts = [profile.branch, profile.college].map((p) => p.trim()).filter(Boolean);
  return parts.join(", ").slice(0, 200) || "Education details not added yet";
}

/**
 * Real things the student has done, which the resume may describe: completed
 * milestones, verified skills with their evidence, and the latest gap report's
 * truthful bullets. The model is told to write only from this list.
 */
export function collectEvidence(
  profile: Pick<StudentProfile, "roadmap" | "skills" | "gapReports">
): string[] {
  const milestones = profile.roadmap.milestones
    .filter((m) => m.status === "done")
    .map((m) => `Completed milestone: ${m.title}`);
  const proven = profile.skills
    .filter((s) => s.verified)
    .map((s) => `Verified skill: ${s.name}${s.evidence ? ` (${s.evidence})` : ""}`);
  const bullets = profile.gapReports[0]?.resumeBullets ?? [];
  return [...milestones, ...proven, ...bullets].map((e) => e.slice(0, 300)).slice(0, MAX_EVIDENCE);
}
