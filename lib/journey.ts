import type { StudentProfile } from "./types";

/** Home dashboard; sits above the chapters in navigation but is not one of them. */
export const BASE_CAMP = { href: "/base-camp", label: "Base Camp", shortLabel: "Home" } as const;

/** One stop on the student's journey. The app reads as chapters of one story. */
export interface Chapter {
  href: string;
  label: string;
  shortLabel: string;
  /** The question this chapter answers for the student. */
  question: string;
  /** The problem-statement area (1–8) this chapter mainly serves; see `lib/career-areas`. */
  area: number;
  isComplete: (profile: StudentProfile) => boolean;
}

export const CHAPTERS: readonly Chapter[] = [
  {
    href: "/onboard",
    label: "My Profile",
    shortLabel: "Profile",
    question: "Who am I?",
    area: 1,
    isComplete: (p) => Boolean(p.name) && p.interests.length > 0,
  },
  {
    href: "/test-drive",
    label: "Test Drive",
    shortLabel: "Drive",
    question: "What fits me?",
    area: 1,
    isComplete: (p) => p.testDriveResults.length > 0,
  },
  {
    href: "/futures",
    label: "Parallel Futures",
    shortLabel: "Futures",
    question: "Which future do I choose?",
    area: 1,
    isComplete: (p) => Boolean(p.chosenPath),
  },
  {
    href: "/roadmap",
    label: "Roadmap",
    shortLabel: "Route",
    question: "How do I get there?",
    area: 2,
    // Starter milestones can exist before a path is chosen; the roadmap itself needs one.
    isComplete: (p) => Boolean(p.chosenPath) && p.roadmap.milestones.length > 0,
  },
  {
    href: "/proof",
    label: "Proof of Work",
    shortLabel: "Proof",
    question: "Can I prove my skills?",
    area: 4,
    isComplete: (p) => p.skills.some((s) => s.verified),
  },
  {
    href: "/gap",
    label: "Gap Compiler",
    shortLabel: "Gap",
    question: "Am I ready for the job?",
    area: 7,
    isComplete: (p) => p.gapReports.length > 0,
  },
  {
    href: "/resume",
    label: "Resume Studio",
    shortLabel: "Resume",
    question: "How do I present myself?",
    area: 6,
    isComplete: (p) => Boolean(p.identityKit),
  },
  {
    href: "/interview",
    label: "Interview Coach",
    shortLabel: "Interview",
    question: "Can I crack the interview?",
    area: 6,
    isComplete: (p) => p.interviewSessions.length > 0,
  },
  {
    href: "/agent",
    label: "Agent HQ",
    shortLabel: "Agent",
    question: "Who keeps me on track?",
    area: 8,
    isComplete: (p) => p.weeklyPlans.length > 0,
  },
];

/** Index of the chapter for a pathname, or -1 for non-chapter pages. */
export function chapterIndex(pathname: string): number {
  return CHAPTERS.findIndex((c) => c.href === pathname);
}

/** Two-digit chapter number, e.g. 0 → "01". */
export function chapterNumber(index: number): string {
  return String(index + 1).padStart(2, "0");
}

/** Percentage of chapters completed (0–100). */
export function journeyPercent(profile: StudentProfile): number {
  const done = CHAPTERS.filter((c) => c.isComplete(profile)).length;
  return Math.round((done / CHAPTERS.length) * 100);
}

/** Setup screens shown as a focused flow: no route rail, demo switcher or chapter footer. */
export function isFocusedFlow(pathname: string): boolean {
  return pathname === "/onboard";
}

/**
 * Pages that get the floating Ask CareerOS button: Base Camp, Account and every chapter
 * except focused setup flows and Agent HQ (which has the chat built in).
 * Never the landing or public portfolio pages.
 */
export function showsAskCareerOS(pathname: string): boolean {
  if (pathname === "/agent" || isFocusedFlow(pathname)) return false;
  return pathname === BASE_CAMP.href || pathname === "/account" || chapterIndex(pathname) >= 0;
}
