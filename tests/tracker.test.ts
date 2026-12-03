import { beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/telegram/route";
import { DEMO_PERSONAS } from "@/lib/demo";
import {
  daysUntil,
  deadlineLabel,
  deadlineTone,
  fromOpportunity,
  sortApplications,
  upcomingDeadlines,
  withStatus,
} from "@/lib/features/tracker/pipeline";
import type { Application } from "@/lib/features/tracker/records";
import { formatDeadlineReminder } from "@/lib/features/tracker/reminder";
import { sendTelegramMessage } from "@/lib/telegram";

/** The shape of the handle the server signs when a chat links. */
const SIGNED_HANDLE = `12345.${"A".repeat(43)}`;

vi.mock("@/lib/telegram", () => ({
  sendTelegramMessage: vi.fn(async () => true),
  getTelegramConfig: vi.fn(() => ({ enabled: true, botUsername: "bot" })),
  findChatByLinkCode: vi.fn(async () => null),
}));

const TODAY = "2026-12-04";

function app(overrides: Partial<Application>): Application {
  return {
    id: "a",
    title: "Internship",
    organisation: "",
    kind: "internship",
    status: "saved",
    deadline: "",
    url: "",
    notes: "",
    updatedAt: "2026-12-01T00:00:00.000Z",
    ...overrides,
  };
}

describe("deadline countdown", () => {
  it("counts whole days and labels them", () => {
    expect(daysUntil("2026-12-07", TODAY)).toBe(3);
    expect(deadlineLabel(daysUntil("2026-12-04", TODAY))).toBe("Due today");
    expect(deadlineLabel(1)).toBe("1 day left");
    expect(deadlineLabel(-1)).toBe("Closed yesterday");
    expect(deadlineLabel(-5)).toBe("Closed 5 days ago");
    expect(deadlineLabel(daysUntil("", TODAY))).toBe("No deadline");
  });

  it("colours urgent, soon and distant deadlines", () => {
    expect(deadlineTone(2)).toBe("rose");
    expect(deadlineTone(8)).toBe("amber");
    expect(deadlineTone(30)).toBe("outline");
    expect(deadlineTone(-2)).toBe("outline");
  });
});

describe("pipeline helpers", () => {
  it("sorts by stage, then soonest deadline, with no deadline last", () => {
    const sorted = sortApplications([
      app({ id: "late", deadline: "2026-12-30" }),
      app({ id: "none" }),
      app({ id: "soon", deadline: "2026-12-10" }),
      app({ id: "interview", status: "interview" }),
    ]);
    expect(sorted.map((a) => a.id)).toEqual(["interview", "soon", "late", "none"]);
  });

  it("lists only open applications due within the window", () => {
    const upcoming = upcomingDeadlines(
      [
        app({ id: "soon", deadline: "2026-12-06" }),
        app({ id: "far", deadline: "2027-02-01" }),
        app({ id: "past", deadline: "2026-12-01" }),
        app({ id: "closed", deadline: "2026-12-05", status: "rejected" }),
      ],
      TODAY,
      14
    );
    expect(upcoming.map((u) => [u.app.id, u.days])).toEqual([["soon", 2]]);
  });

  it("moves one application to a new stage", () => {
    const moved = withStatus([app({ id: "x" }), app({ id: "y" })], "x", "applied", "now");
    expect(moved.map((a) => a.status)).toEqual(["applied", "saved"]);
    expect(moved[0].updatedAt).toBe("now");
  });

  it("tracks a Scout opportunity, dropping unsafe links and non-date deadlines", () => {
    const opp = DEMO_PERSONAS.arjun.opportunities[0];
    const tracked = fromOpportunity(
      { ...opp, link: "javascript:alert(1)", deadline: "Rolling" },
      "now"
    );
    expect(tracked.url).toBe("");
    expect(tracked.deadline).toBe("");
    expect(tracked.kind).toBe(opp.type);
  });
});

describe("Telegram deadline reminder", () => {
  beforeEach(() => vi.mocked(sendTelegramMessage).mockClear());

  it("formats upcoming deadlines into one message", () => {
    const text = formatDeadlineReminder([{ title: "SIH", days: 2 }]);
    expect(text).toContain("• SIH: 2 days left");
    expect(formatDeadlineReminder([])).toContain("No application deadlines");
  });

  it("sends server-built text, never text from the client", async () => {
    const res = await POST(
      new Request("http://localhost/api/telegram", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": "10.9.9.1" },
        body: JSON.stringify({
          action: "remind",
          chatId: SIGNED_HANDLE,
          items: [{ title: "Smart India Hackathon", days: 3 }],
        }),
      })
    );

    expect(await res.json()).toEqual({ ok: true, kind: "remind", sent: true });
    expect(sendTelegramMessage).toHaveBeenCalledWith(
      SIGNED_HANDLE,
      expect.stringContaining("• Smart India Hackathon: 3 days left")
    );
  });

  it("rejects reminders with an invalid chat id", async () => {
    const res = await POST(
      new Request("http://localhost/api/telegram", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": "10.9.9.2" },
        body: JSON.stringify({ action: "remind", chatId: "abc", items: [] }),
      })
    );
    expect(res.status).toBe(400);
    expect(sendTelegramMessage).not.toHaveBeenCalled();
  });
});
