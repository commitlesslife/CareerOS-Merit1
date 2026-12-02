import type { Milestone } from "@/lib/types";

const DAY_MS = 86_400_000;

/** Today's date as YYYY-MM-DD (UTC) for the given clock. */
export function todayIso(now: Date = new Date()): string {
  return now.toISOString().slice(0, 10);
}

/** Adds whole days to a YYYY-MM-DD date. */
export function addDays(isoDate: string, days: number): string {
  const base = Date.parse(`${isoDate.slice(0, 10)}T00:00:00Z`);
  return new Date(base + days * DAY_MS).toISOString().slice(0, 10);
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
