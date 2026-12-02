export interface CalendarEventInput {
  title: string;
  description?: string;
  deadlineIso: string; // YYYY-MM-DD or ISO timestamp
  url?: string;
}

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\r?\n/g, "\\n")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,");
}

function formatCompactDate(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  return `${y}${m}${d}`;
}

function addOneDayCompact(isoDatePrefix: string): string {
  const [y, m, d] = isoDatePrefix.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + 1));
  return formatCompactDate(dt);
}

export function buildGoogleCalendarUrl(input: CalendarEventInput): string {
  const startDate = input.deadlineIso.slice(0, 10);
  const startCompact = startDate.replace(/-/g, "");
  const endCompact = addOneDayCompact(startDate);
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: input.title,
    dates: `${startCompact}/${endCompact}`,
    details: [input.description, input.url].filter(Boolean).join("\n\n"),
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function buildIcsContent(input: CalendarEventInput): string {
  const startDate = input.deadlineIso.slice(0, 10);
  const startCompact = startDate.replace(/-/g, "");
  const endCompact = addOneDayCompact(startDate);
  const uid = `${startCompact}-${crypto.randomUUID()}@careeros.merit`;
  const dtStamp = new Date()
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}Z$/, "Z");
  const fullDesc = [input.description, input.url].filter(Boolean).join("\n");

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//CareerOS@Merit//EN",
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${dtStamp}`,
    `DTSTART;VALUE=DATE:${startCompact}`,
    `DTEND;VALUE=DATE:${endCompact}`,
    `SUMMARY:${escapeIcsText(input.title)}`,
    `DESCRIPTION:${escapeIcsText(fullDesc)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}
