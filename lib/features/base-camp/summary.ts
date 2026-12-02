import { sessionScore } from "@/lib/features/interview/records";
import { upcomingDeadlines } from "@/lib/features/tracker/pipeline";
import { CHAPTERS, journeyPercent } from "@/lib/journey";
import type { Milestone, StudentProfile } from "@/lib/types";

/** How far ahead Base Camp looks for application deadlines. */
export const DEADLINE_WINDOW_DAYS = 14;

/** Index of the first chapter the student has not finished, or -1 when all are done. */
export function nextChapterIndex(profile: StudentProfile): number {
  return CHAPTERS.findIndex((c) => !c.isComplete(profile));
}

/** The earliest roadmap milestone still to do. */
export function nextMilestone(profile: StudentProfile): Milestone | null {
  const todo = profile.roadmap.milestones.filter((m) => m.status === "todo");
  return [...todo].sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0] ?? null;
}

/** The most recent mock interview with its average score. */
export function latestInterview(profile: StudentProfile) {
  const latest = [...profile.interviewSessions].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt)
  )[0];
  return latest ? { targetRole: latest.targetRole, score: sessionScore(latest) } : null;
}

/**
 * Everything Base Camp shows at a glance, from the profile alone.
 * `today` is null before hydration so deadlines never differ between server and browser.
 */
export function baseCampSummary(profile: StudentProfile, today: string | null) {
  return {
    percent: journeyPercent(profile),
    nextChapter: nextChapterIndex(profile),
    milestone: nextMilestone(profile),
    deadlines: today
      ? upcomingDeadlines(profile.applications, today, DEADLINE_WINDOW_DAYS).slice(0, 3)
      : [],
    interview: latestInterview(profile),
    pendingApprovals: profile.pendingApprovals.filter((a) => a.status === "pending").length,
    verifiedSkills: profile.skills.filter((s) => s.verified).length,
  };
}

export type BaseCampSummary = ReturnType<typeof baseCampSummary>;
