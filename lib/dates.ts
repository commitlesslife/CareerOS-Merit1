/** Calendar-date helpers. Dates are YYYY-MM-DD strings, read as UTC midnight. */

export const DAY_MS = 86_400_000;
export const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

const utcMidnight = (isoDate: string) => Date.parse(`${isoDate.slice(0, 10)}T00:00:00Z`);

/** Today's date as YYYY-MM-DD (UTC) for the given clock. */
export function todayIso(now: Date = new Date()): string {
  return now.toISOString().slice(0, 10);
}

/** Adds whole days to a YYYY-MM-DD date. */
export function addDays(isoDate: string, days: number): string {
  return new Date(utcMidnight(isoDate) + days * DAY_MS).toISOString().slice(0, 10);
}

/** Whole days from `today` to `deadline`; null unless both are YYYY-MM-DD dates. */
export function daysUntil(deadline: string, today: string): number | null {
  if (!ISO_DATE.test(deadline) || !ISO_DATE.test(today)) return null;
  return Math.round((utcMidnight(deadline) - utcMidnight(today)) / DAY_MS);
}
