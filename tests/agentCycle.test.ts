import { beforeEach, describe, expect, it, vi } from "vitest";
import { EMPTY_PROFILE } from "@/lib/demo";
import { WeeklyPlanDraftSchema } from "@/lib/features/agent/cycle-schemas";
import { runAgentCycle } from "@/lib/features/agent/cycle";
import { generateGrounded, generateJSON } from "@/lib/gemini";
import { sendTelegramMessage } from "@/lib/telegram";
import type { Milestone, PendingApproval, StudentProfile } from "@/lib/types";

vi.mock("@/lib/gemini", () => ({ generateJSON: vi.fn(), generateGrounded: vi.fn() }));
vi.mock("@/lib/telegram", () => ({ sendTelegramMessage: vi.fn() }));
vi.mock("@/lib/log", () => ({ logError: vi.fn() }));

const slipped: Milestone = {
  id: "m-old",
  title: "Build a CLI tool",
  dueDate: "2020-01-01",
  status: "todo",
  skills: [],
};
const upcoming: Milestone = { ...slipped, id: "m-new", title: "Ship API", dueDate: "2999-01-01" };

const weeklyDraft = { focus: "Ship the API", tasks: ["Write routes", "Add tests", "Deploy it"] };
const reroutePlan = {
  summary: "Moved deadlines out",
  changes: ["Dropped the CLI tool"],
  milestones: [
    { title: "Build REST API", weeksFromNow: 2, skills: ["Node"], kind: "build" },
    { title: "Deploy the API", weeksFromNow: 4, skills: [], kind: "build" },
  ],
};

function profile(overrides: Partial<StudentProfile> = {}): StudentProfile {
  return {
    ...EMPTY_PROFILE,
    name: "Asha",
    educationLevel: "undergrad",
    chosenPath: "Backend developer",
    roadmap: { milestones: [slipped] },
    ...overrides,
  };
}

function pendingReroute(): PendingApproval {
  return {
    id: "apr-existing",
    agent: "Planner",
    title: "Already proposed",
    description: "",
    actionType: "reroute_roadmap",
    createdAt: "2026-01-01T00:00:00Z",
    status: "pending",
  };
}

const rerouteApprovals = (approvals: PendingApproval[]) =>
  approvals.filter((a) => a.actionType === "reroute_roadmap");

describe("runAgentCycle", () => {
  beforeEach(() => {
    vi.mocked(generateJSON).mockReset();
    vi.mocked(generateGrounded).mockReset();
    vi.mocked(sendTelegramMessage).mockReset();
    vi.mocked(generateJSON).mockImplementation(async (_prompt, schema) =>
      schema === WeeklyPlanDraftSchema ? weeklyDraft : reroutePlan
    );
  });

  it("proposes a dated reroute approval when milestones slipped", async () => {
    const res = await runAgentCycle({ profile: profile(), liveSearch: false });

    const [reroute] = rerouteApprovals(res.newApprovals);
    expect(reroute).toMatchObject({ agent: "Planner", status: "pending" });
    expect(reroute.description).toContain("Moved deadlines out");
    const payload = reroute.payload as { milestones: Milestone[] };
    expect(payload.milestones.map((m) => m.title)).toEqual(["Build REST API", "Deploy the API"]);
  });

  it("proposes no reroute when the roadmap is on track", async () => {
    const res = await runAgentCycle({
      profile: profile({ roadmap: { milestones: [upcoming] } }),
      liveSearch: false,
    });

    expect(rerouteApprovals(res.newApprovals)).toHaveLength(0);
    expect(res.events.map((e) => e.detail)).toContain("On track — no slipped milestones.");
  });

  it("proposes no reroute when the student has not chosen a path", async () => {
    const res = await runAgentCycle({ profile: profile({ chosenPath: "" }), liveSearch: false });

    expect(rerouteApprovals(res.newApprovals)).toHaveLength(0);
  });

  it("does not duplicate a reroute that is already pending", async () => {
    const res = await runAgentCycle({
      profile: profile({ pendingApprovals: [pendingReroute()] }),
      liveSearch: false,
    });

    expect(rerouteApprovals(res.newApprovals)).toHaveLength(0);
    expect(res.events.map((e) => e.detail)).toContain("Reroute already awaiting your approval.");
    expect(generateJSON).toHaveBeenCalledTimes(1);
  });

  it("builds an undone weekly plan from the model draft", async () => {
    const res = await runAgentCycle({ profile: profile(), liveSearch: false });

    expect(res.weeklyPlan.focus).toBe("Ship the API");
    expect(res.weeklyPlan.tasks.map((t) => [t.title, t.done])).toEqual([
      ["Write routes", false],
      ["Add tests", false],
      ["Deploy it", false],
    ]);
  });

  describe("Telegram", () => {
    it("is not-linked, and sends nothing, without a chat id", async () => {
      const res = await runAgentCycle({ profile: profile(), liveSearch: false });

      expect(res.telegram).toBe("not-linked");
      expect(sendTelegramMessage).not.toHaveBeenCalled();
    });

    it("is sent when linked and the send succeeds", async () => {
      vi.mocked(sendTelegramMessage).mockResolvedValue(true);

      const res = await runAgentCycle({
        profile: profile({ telegramChatId: "12345" }),
        liveSearch: false,
      });

      expect(res.telegram).toBe("sent");
      const [chatId, text] = vi.mocked(sendTelegramMessage).mock.calls[0];
      expect(chatId).toBe("12345");
      expect(text).toContain("Ship the API");
    });

    it("is not-configured when the server cannot send", async () => {
      vi.mocked(sendTelegramMessage).mockResolvedValue(false);

      const res = await runAgentCycle({
        profile: profile({ telegramChatId: "12345" }),
        liveSearch: false,
      });

      expect(res.telegram).toBe("not-configured");
    });

    it("is failed, but the cycle still succeeds, when sending throws", async () => {
      vi.mocked(sendTelegramMessage).mockRejectedValue(new Error("network down"));

      const res = await runAgentCycle({
        profile: profile({ telegramChatId: "12345" }),
        liveSearch: false,
      });

      expect(res.ok).toBe(true);
      expect(res.telegram).toBe("failed");
    });
  });

  describe("live search", () => {
    it("keeps only safe https sources as leads", async () => {
      vi.mocked(generateGrounded).mockResolvedValue({
        text: "Hackathon X — students — fits",
        sources: [
          { title: "Safe", uri: "https://example.com/a" },
          { title: "Unsafe", uri: "javascript:alert(1)" },
        ],
      });

      const res = await runAgentCycle({ profile: profile(), liveSearch: true });

      expect(res.liveLeads).toEqual([{ title: "Safe", uri: "https://example.com/a" }]);
      expect(res.liveSummary).toContain("Hackathon X");
    });

    it("does not call Google Search unless requested", async () => {
      await runAgentCycle({ profile: profile(), liveSearch: false });

      expect(generateGrounded).not.toHaveBeenCalled();
    });

    it("still succeeds when the live scan fails, noting that it was skipped", async () => {
      vi.mocked(generateGrounded).mockRejectedValue(new Error("quota"));

      const res = await runAgentCycle({ profile: profile(), liveSearch: true });

      expect(res.ok).toBe(true);
      expect(res.liveLeads).toEqual([]);
      expect(res.events.map((e) => e.action)).toContain("Live scan skipped");
    });
  });

  it("brackets the event log with cycle start and completion", async () => {
    const res = await runAgentCycle({ profile: profile(), liveSearch: false });

    expect(res.events[0].action).toBe("Weekly cycle started");
    expect(res.events.at(-1)?.action).toBe("Cycle complete");
    expect(res.events.at(-1)?.detail).toBe(
      `${res.newApprovals.length} decision(s) waiting for you.`
    );
  });
});
