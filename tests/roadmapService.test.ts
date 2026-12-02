import { beforeEach, describe, expect, it, vi } from "vitest";
import { DEMO_PERSONAS } from "@/lib/demo";
import { toProfileBrief } from "@/lib/features/profile-brief";
import type { PlannedMilestone } from "@/lib/features/roadmap/schemas";
import { runRoadmapAction, toDatedMilestones } from "@/lib/features/roadmap/service";
import { generateJSON } from "@/lib/gemini";

vi.mock("@/lib/gemini", () => ({ generateJSON: vi.fn() }));

const student = toProfileBrief(DEMO_PERSONAS.priya);
const today = "2026-12-02";

function planned(title: string, weeksFromNow: number): PlannedMilestone {
  return { title, weeksFromNow, skills: ["Biology"], kind: "learn" };
}

describe("toDatedMilestones", () => {
  it("converts weeksFromNow to due dates and sorts by date", () => {
    const result = toDatedMilestones([planned("Later", 4), planned("Sooner", 1)], today);

    expect(result.map((m) => [m.title, m.dueDate])).toEqual([
      ["Sooner", "2026-12-09"],
      ["Later", "2026-12-30"],
    ]);
  });

  it("creates todo milestones with unique ids and keeps skills and kind", () => {
    const [a, b] = toDatedMilestones([planned("A", 1), planned("B", 1)], today);

    expect(a.id).not.toBe(b.id);
    expect(a).toMatchObject({ status: "todo", skills: ["Biology"], kind: "learn" });
  });
});

describe("runRoadmapAction", () => {
  beforeEach(() => {
    vi.mocked(generateJSON).mockReset();
  });

  it("generates a dated roadmap with the model's summary", async () => {
    vi.mocked(generateJSON).mockResolvedValue({
      summary: "Start with foundations",
      milestones: [planned("Second", 6), planned("First", 2)],
    });

    const res = await runRoadmapAction({
      action: "generate",
      student,
      chosenPath: "Medicine",
      skills: [],
    });

    if (res.kind !== "generated") throw new Error("unexpected kind");
    expect(res.summary).toBe("Start with foundations");
    expect(res.milestones.map((m) => m.title)).toEqual(["First", "Second"]);
    expect(res.milestones[0].dueDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it("returns a reroute proposal with dated milestones and the change list", async () => {
    vi.mocked(generateJSON).mockResolvedValue({
      summary: "Shifted by a month",
      changes: ["Moved exam prep"],
      milestones: [planned("Revise", 3), planned("Mock test", 1)],
    });

    const res = await runRoadmapAction({
      action: "reroute",
      student,
      chosenPath: "Medicine",
      skills: [],
      milestones: DEMO_PERSONAS.priya.roadmap.milestones,
    });

    if (res.kind !== "reroute") throw new Error("unexpected kind");
    expect(res.proposal.summary).toBe("Shifted by a month");
    expect(res.proposal.changes).toEqual(["Moved exam prep"]);
    expect(res.proposal.milestones.map((m) => m.title)).toEqual(["Mock test", "Revise"]);
  });
});
