import { addDays } from "@/lib/dates";
import type { Milestone } from "@/lib/types";

export { addDays, todayIso } from "@/lib/dates";

/** Upcoming (not done) milestones as prompt lines, e.g. "- [todo] due 2026-12-12: Ship API". */
export function formatUpcomingMilestones(milestones: readonly Milestone[], limit: number): string {
  return milestones
    .filter((m) => m.status !== "done")
    .slice(0, limit)
    .map((m) => `- [${m.status}] due ${m.dueDate}: ${m.title}`)
    .join("\n");
}

/** Milestones that are not done and whose due date has passed (or already marked missed). */
export function findSlippedMilestones(milestones: Milestone[], today: string): Milestone[] {
  return milestones.filter(
    (m) => m.status === "missed" || (m.status === "todo" && m.dueDate.slice(0, 10) < today)
  );
}

/** Marks overdue "todo" milestones as "missed". Returns the same array if nothing changed. */
export function markOverdue(milestones: Milestone[], today: string): Milestone[] {
  let changed = false;
  const next = milestones.map((m) => {
    if (m.status === "todo" && m.dueDate.slice(0, 10) < today) {
      changed = true;
      return { ...m, status: "missed" as const };
    }
    return m;
  });
  return changed ? next : milestones;
}

export interface RoadmapProgress {
  total: number;
  done: number;
  missed: number;
  percent: number;
}

/** Completion statistics for a roadmap. */
export function roadmapProgress(milestones: Milestone[]): RoadmapProgress {
  const total = milestones.length;
  const done = milestones.filter((m) => m.status === "done").length;
  const missed = milestones.filter((m) => m.status === "missed").length;
  return { total, done, missed, percent: total === 0 ? 0 : Math.round((done / total) * 100) };
}

/**
 * Applies an approved reroute: completed milestones are kept as history,
 * everything else is replaced by the new plan, sorted by due date.
 */
export function applyReroute(current: Milestone[], replacement: Milestone[]): Milestone[] {
  const done = current.filter((m) => m.status === "done");
  return [...done, ...replacement].sort((a, b) => a.dueDate.localeCompare(b.dueDate)).slice(0, 50);
}

export interface SprintWeek {
  week: number;
  focus: string;
  deliverable: string;
}

/** What a gap-report sprint needs to become roadmap milestones. */
export interface SprintPlan {
  sprint: SprintWeek[];
  role: string;
  skills: string[];
  startDate: string;
  makeId: (week: number) => string;
}

/** Converts a gap-report sprint into weekly roadmap milestones starting from `startDate`. */
export function sprintToMilestones(plan: SprintPlan): Milestone[] {
  const { sprint, role, skills, startDate, makeId } = plan;
  return sprint.map((w) => ({
    id: makeId(w.week),
    title: `${role} sprint · Week ${w.week}: ${w.focus} — ${w.deliverable}`.slice(0, 500),
    dueDate: addDays(startDate, w.week * 7),
    status: "todo" as const,
    skills: skills.slice(0, 5),
  }));
}
