import { describe, expect, it } from "vitest";
import { buildGoogleCalendarUrl, buildIcsContent } from "@/lib/calendar";

describe("calendar helpers", () => {
  it("buildGoogleCalendarUrl formats TEMPLATE URL with start and next-day end", () => {
    const url = buildGoogleCalendarUrl({
      title: "SIH Deadline",
      description: "Submit team PPT",
      deadlineIso: "2026-12-20",
      url: "https://www.sih.gov.in/",
    });
    const parsed = new URL(url);
    expect(parsed.origin).toBe("https://calendar.google.com");
    expect(parsed.searchParams.get("action")).toBe("TEMPLATE");
    expect(parsed.searchParams.get("text")).toBe("SIH Deadline");
    expect(parsed.searchParams.get("dates")).toBe("20261220/20261221");
  });

  it("buildIcsContent outputs CRLF lines, VEVENT fields, DTEND, and RFC 5545 escaping", () => {
    const ics = buildIcsContent({
      title: "Exam, Phase 1; Morning",
      description: "Bring ID, admit card; arrive early",
      deadlineIso: "2026-12-31",
    });

    expect(ics).toContain("\r\n");
    expect(ics).toContain("BEGIN:VCALENDAR");
    expect(ics).toContain("BEGIN:VEVENT");
    expect(ics).toContain("DTSTART;VALUE=DATE:20261231");
    expect(ics).toContain("DTEND;VALUE=DATE:20270101");
    expect(ics).toContain("SUMMARY:Exam\\, Phase 1\\; Morning");
    expect(ics).toContain("DESCRIPTION:Bring ID\\, admit card\\; arrive early");
    expect(ics).toContain("END:VEVENT");
    expect(ics).toContain("END:VCALENDAR");
  });
});
