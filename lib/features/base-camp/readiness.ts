import type { StudentProfile } from "@/lib/types";
import { latestInterview } from "./summary";

/** One weighted signal in the readiness score, with the evidence behind it. */
export interface ReadinessPart {
  id: "direction" | "skills" | "roadmap" | "applications" | "interview" | "identity";
  label: string;
  /** Share of the total score, in percent; all weights add up to 100. */
  weight: number;
  /** How complete this signal is, from 0 to 1. */
  value: number;
  detail: string;
  href: string;
}

export interface Readiness {
  score: number;
  parts: ReadinessPart[];
}

/** Applications that count as sent: anything past "saved" except a rejection. */
const SENT = new Set(["applied", "interview", "offer"]);
const TARGET_APPLICATIONS = 3;

const ratio = (done: number, total: number) => (total > 0 ? Math.min(1, done / total) : 0);

function direction(p: StudentProfile): Pick<ReadinessPart, "value" | "detail"> {
  if (p.chosenPath) return { value: 1, detail: `Heading for ${p.chosenPath}` };
  if (p.testDriveResults.length > 0) return { value: 0.5, detail: "Test-drove a career" };
  return { value: 0, detail: "No career chosen yet" };
}

function skills(p: StudentProfile): Pick<ReadinessPart, "value" | "detail"> {
  const proven = p.skills.filter((s) => s.verified).length;
  return {
    value: ratio(proven, p.skills.length),
    detail: `${proven} of ${p.skills.length} proven`,
  };
}

function roadmap(p: StudentProfile): Pick<ReadinessPart, "value" | "detail"> {
  const { milestones } = p.roadmap;
  const done = milestones.filter((m) => m.status === "done").length;
  return { value: ratio(done, milestones.length), detail: `${done} of ${milestones.length} done` };
}

function applications(p: StudentProfile): Pick<ReadinessPart, "value" | "detail"> {
  const sent = p.applications.filter((a) => SENT.has(a.status)).length;
  return {
    value: ratio(sent, TARGET_APPLICATIONS),
    detail: `${sent} of ${TARGET_APPLICATIONS} sent`,
  };
}

function interview(p: StudentProfile): Pick<ReadinessPart, "value" | "detail"> {
  const latest = latestInterview(p);
  if (!latest) return { value: 0, detail: "No mock interview yet" };
  return { value: latest.score / 10, detail: `Latest mock ${latest.score}/10` };
}

function identity(p: StudentProfile): Pick<ReadinessPart, "value" | "detail"> {
  return p.identityKit
    ? { value: 1, detail: "Resume and LinkedIn ready" }
    : { value: 0, detail: "Resume not drafted" };
}

const PARTS: readonly (Omit<ReadinessPart, "value" | "detail"> & {
  measure: (p: StudentProfile) => Pick<ReadinessPart, "value" | "detail">;
})[] = [
  { id: "direction", label: "Direction", weight: 15, href: "/futures", measure: direction },
  { id: "skills", label: "Proven skills", weight: 25, href: "/proof", measure: skills },
  { id: "roadmap", label: "Roadmap", weight: 20, href: "/roadmap", measure: roadmap },
  {
    id: "applications",
    label: "Applications",
    weight: 15,
    href: "/agent",
    measure: applications,
  },
  { id: "interview", label: "Interview", weight: 15, href: "/interview", measure: interview },
  { id: "identity", label: "Resume", weight: 10, href: "/resume", measure: identity },
];

/**
 * A transparent career-readiness score from what the student has actually done.
 * Each part is weighted and explained, so the number is a progress signal the student
 * can act on, never a prediction of being hired.
 */
export function careerReadiness(profile: StudentProfile): Readiness {
  const parts = PARTS.map(({ measure, ...part }) => ({ ...part, ...measure(profile) }));
  const score = Math.round(parts.reduce((sum, p) => sum + p.weight * p.value, 0));
  return { score, parts };
}
