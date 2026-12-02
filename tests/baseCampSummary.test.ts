import { beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/today-plan/route";
import { buildTodayPlanPrompt } from "@/lib/features/base-camp/prompts";
import { todayPlanRequest } from "@/lib/features/base-camp/request";
import type { TodayPlan } from "@/lib/features/base-camp/schemas";
import { fitToBudget } from "@/lib/features/base-camp/service";
import {
  baseCampSummary,
  latestInterview,
  nextChapterIndex,
  nextMilestone,
} from "@/lib/features/base-camp/summary";
import { DEMO_PERSONAS, EMPTY_PROFILE } from "@/lib/demo";
import { generateJSON } from "@/lib/gemini";
import { CHAPTERS } from "@/lib/journey";

vi.mock("@/lib/gemini", () => ({ generateJSON: vi.fn() }));

const arjun = DEMO_PERSONAS.arjun;
const task = (title: string, minutes: number) => ({
  title,
  minutes,
  why: "Moves the goal forward.",
  href: "/proof",
});
const PLAN: TodayPlan = {
  focus: "Finish the internship application",
  tasks: [task("Polish resume", 20), task("Apply", 15), task("Two DSA problems", 30)],
};

let requestCounter = 0;
function post(body: unknown): Request {
  requestCounter += 1;
  return new Request("http://localhost/api/today-plan", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-forwarded-for": `10.10.0.${requestCounter}` },
    body: JSON.stringify(body),
  });
}

describe("baseCampSummary", () => {
  it("points a new student at the first chapter", () => {
    const summary = baseCampSummary(EMPTY_PROFILE, "2026-12-03");
    expect(summary.nextChapter).toBe(0);
    expect(summary.percent).toBe(0);
    expect(summary.milestone).toBeNull();
    expect(summary.interview).toBeNull();
    expect(summary.deadlines).toEqual([]);
  });

  it("summarises a student mid-journey", () => {
    const summary = baseCampSummary(arjun, "2026-12-03");
    expect(summary.nextChapter).toBe(nextChapterIndex(arjun));
    expect(summary.pendingApprovals).toBe(
      arjun.pendingApprovals.filter((a) => a.status === "pending").length
    );
    expect(summary.deadlines.map((d) => d.days)).toEqual(
      [...summary.deadlines.map((d) => d.days)].sort((a, b) => a - b)
    );
    expect(summary.deadlines.every((d) => d.days >= 0 && d.days <= 14)).toBe(true);
  });

  it("shows no deadlines before the browser knows today's date", () => {
    expect(baseCampSummary(arjun, null).deadlines).toEqual([]);
  });

  it("picks the earliest milestone still to do", () => {
    const profile = {
      ...arjun,
      roadmap: {
        milestones: [
          { id: "a", title: "Later", dueDate: "2027-01-20", status: "todo" as const, skills: [] },
          { id: "b", title: "Done", dueDate: "2026-12-01", status: "done" as const, skills: [] },
          { id: "c", title: "Sooner", dueDate: "2026-12-10", status: "todo" as const, skills: [] },
        ],
      },
    };
    expect(nextMilestone(profile)?.title).toBe("Sooner");
  });

  it("reports the newest interview's score", () => {
    const old = { id: "1", targetRole: "Old", createdAt: "2026-10-01", answers: [] };
    const newer = {
      id: "2",
      targetRole: "SDE Intern",
      createdAt: "2026-11-30",
      answers: [
        {
          question: "Q",
          kind: "technical" as const,
          answer: "A",
          score: 7,
          strengths: [],
          improvements: [],
          modelAnswer: "M",
        },
      ],
    };
    expect(latestInterview({ ...arjun, interviewSessions: [old, newer] })).toEqual({
      targetRole: "SDE Intern",
      score: 7,
    });
  });

  it("returns -1 once every chapter is complete", () => {
    const allDone = CHAPTERS.every((c) => c.isComplete(arjun));
    expect(nextChapterIndex(arjun) === -1).toBe(allDone);
  });
});

describe("fitToBudget", () => {
  it("drops tasks that would go over the time available", () => {
    expect(fitToBudget(PLAN, 30).tasks.map((t) => t.title)).toEqual(["Polish resume"]);
    expect(fitToBudget(PLAN, 60).tasks.map((t) => t.title)).toEqual(["Polish resume", "Apply"]);
  });

  it("keeps a shortened first task when even that is too long", () => {
    expect(fitToBudget(PLAN, 15).tasks).toEqual([{ ...PLAN.tasks[0], minutes: 15 }]);
  });
});

describe("today plan request and prompt", () => {
  it("passes the next chapter, deadlines and skills still to prove", () => {
    const summary = baseCampSummary(arjun, "2026-12-03");
    const req = todayPlanRequest(arjun, summary, 60);
    expect(req.minutes).toBe(60);
    expect(req.deadlines).toHaveLength(summary.deadlines.length);
    expect(
      req.skillsToBuild.every((s) => arjun.skills.some((k) => k.name === s && !k.verified))
    ).toBe(true);
    const prompt = buildTodayPlanPrompt(req);
    expect(prompt).toContain("<<<minutes_available_today>>>\n60");
    expect(prompt).toContain("/interview");
  });
});

describe("POST /api/today-plan", () => {
  beforeEach(() => vi.mocked(generateJSON).mockReset());

  it("returns a plan trimmed to the student's time", async () => {
    vi.mocked(generateJSON).mockResolvedValueOnce(PLAN);
    const body = todayPlanRequest(arjun, baseCampSummary(arjun, "2026-12-03"), 30);
    const res = await POST(post(body));
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(
      json.plan.tasks.reduce((sum: number, t: { minutes: number }) => sum + t.minutes, 0)
    ).toBeLessThanOrEqual(30);
  });

  it("rejects time budgets that are not on offer", async () => {
    const body = todayPlanRequest(arjun, baseCampSummary(arjun, "2026-12-03"), 45);
    expect((await POST(post(body))).status).toBe(400);
    expect(generateJSON).not.toHaveBeenCalled();
  });
});
