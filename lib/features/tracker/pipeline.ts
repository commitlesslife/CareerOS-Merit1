import type { Opportunity } from "@/lib/types";
import { isSafeHttpsUrl } from "@/lib/url";
import type { Application, ApplicationStatus } from "./records";

const DAY_MS = 24 * 60 * 60 * 1000;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Order of the pipeline, used to sort the board: active stages first, closed ones last. */
const STAGE_ORDER: Record<ApplicationStatus, number> = {
  interview: 0,
  applied: 1,
  saved: 2,
  offer: 3,
  rejected: 4,
};

/** Statuses where a deadline no longer matters. */
const CLOSED: ReadonlySet<ApplicationStatus> = new Set(["offer", "rejected"]);

/** Whole days from `today` to `deadline` (both YYYY-MM-DD); null when there is no deadline. */
export function daysUntil(deadline: string, today: string): number | null {
  if (!ISO_DATE.test(deadline) || !ISO_DATE.test(today)) return null;
  return Math.round((Date.parse(deadline) - Date.parse(today)) / DAY_MS);
}

/** Human countdown for a deadline, e.g. "Due today", "3 days left", "Closed 2 days ago". */
export function deadlineLabel(days: number | null): string {
  if (days === null) return "No deadline";
  if (days === 0) return "Due today";
  if (days === 1) return "1 day left";
  if (days > 1) return `${days} days left`;
  return days === -1 ? "Closed yesterday" : `Closed ${-days} days ago`;
}

/** Badge colour for a countdown: urgent within 3 days, soon within 10, otherwise calm. */
export function deadlineTone(days: number | null): "rose" | "amber" | "outline" {
  if (days === null || days < 0) return "outline";
  if (days <= 3) return "rose";
  return days <= 10 ? "amber" : "outline";
}

/** Sorts by pipeline stage, then soonest deadline (no deadline last). */
export function sortApplications(apps: Application[]): Application[] {
  const deadlineKey = (a: Application) => a.deadline || "9999-12-31";
  return [...apps].sort(
    (a, b) =>
      STAGE_ORDER[a.status] - STAGE_ORDER[b.status] || deadlineKey(a).localeCompare(deadlineKey(b))
  );
}

/** Open applications due within `withinDays` (and not already past), soonest first. */
export function upcomingDeadlines(apps: Application[], today: string, withinDays: number) {
  return sortApplications(apps)
    .filter((a) => !CLOSED.has(a.status))
    .map((a) => ({ app: a, days: daysUntil(a.deadline, today) }))
    .filter((x): x is { app: Application; days: number } => x.days !== null)
    .filter((x) => x.days >= 0 && x.days <= withinDays)
    .sort((a, b) => a.days - b.days);
}

/** Moves one application to a new stage. */
export function withStatus(
  apps: Application[],
  id: string,
  status: ApplicationStatus,
  now: string
): Application[] {
  return apps.map((a) => (a.id === id ? { ...a, status, updatedAt: now } : a));
}

/** The tracker id for a Scout opportunity, so "already tracked" checks match what was created. */
export function trackingId(opp: Pick<Opportunity, "id">): string {
  return `app-${opp.id}`.slice(0, 80);
}

/** Turns an opportunity the Scout found into a tracked application. */
export function fromOpportunity(opp: Opportunity, now: string): Application {
  return {
    id: trackingId(opp),
    title: opp.title.slice(0, 120),
    organisation: "",
    kind: opp.type,
    status: opp.status === "applied" ? "applied" : "saved",
    deadline: ISO_DATE.test(opp.deadline) ? opp.deadline : "",
    url: isSafeHttpsUrl(opp.link) ? opp.link.slice(0, 500) : "",
    notes: opp.matchReason.slice(0, 500),
    updatedAt: now,
  };
}
