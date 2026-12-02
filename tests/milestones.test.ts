import { describe, expect, it } from "vitest";
import {
  addDays,
  applyReroute,
  findSlippedMilestones,
  markOverdue,
  roadmapProgress,
  sprintToMilestones,
  todayIso,
} from "@/lib/features/roadmap/milestones";
import type { Milestone } from "@/lib/types";

function ms(id: string, dueDate: string, status: Milestone["status"] = "todo"): Milestone {
  return { id, title: `Milestone ${id}`, dueDate, status, skills: [] };
}

describe("todayIso", () => {
  it("formats the given clock as a UTC YYYY-MM-DD date", () => {
    expect(todayIso(new Date("2026-03-04T23:59:59Z"))).toBe("2026-03-04");
  });
});

describe("addDays", () => {
  it.each([
    ["2026-01-30", 3, "2026-02-02"],
    ["2026-12-30", 5, "2027-01-04"],
    ["2028-02-28", 1, "2028-02-29"],
    ["2026-03-10", 0, "2026-03-10"],
    ["2026-03-10", -10, "2026-02-28"],
  ])("%s + %i days = %s", (start, days, expected) => {
    expect(addDays(start, days)).toBe(expected);
  });

  it("ignores a time suffix on the input date", () => {
    expect(addDays("2026-01-01T15:00:00Z", 1)).toBe("2026-01-02");
  });
});

describe("findSlippedMilestones", () => {
  const today = "2026-06-15";

  it("returns missed milestones and overdue todo milestones only", () => {
    const list = [
      ms("overdue", "2026-06-14"),
      ms("missed", "2026-07-30", "missed"),
      ms("due-today", "2026-06-15"),
      ms("future", "2026-06-20"),
      ms("done-late", "2026-01-01", "done"),
    ];

    expect(findSlippedMilestones(list, today).map((m) => m.id)).toEqual(["overdue", "missed"]);
  });
});

describe("markOverdue", () => {
  const today = "2026-06-15";

  it("marks overdue todo milestones as missed without touching others", () => {
    const list = [ms("a", "2026-06-01"), ms("b", "2026-06-30"), ms("c", "2026-06-01", "done")];

    const result = markOverdue(list, today);

    expect(result.map((m) => m.status)).toEqual(["missed", "todo", "done"]);
    expect(list[0].status).toBe("todo");
  });

  it("returns the same array reference when nothing changed", () => {
    const list = [ms("a", "2026-06-30"), ms("b", "2026-06-01", "done")];

    expect(markOverdue(list, today)).toBe(list);
  });
});

describe("roadmapProgress", () => {
  it("counts done and missed milestones and rounds the percentage", () => {
    const list = [
      ms("a", "2026-01-01", "done"),
      ms("b", "2026-01-02", "missed"),
      ms("c", "2026-01-03"),
    ];

    expect(roadmapProgress(list)).toEqual({ total: 3, done: 1, missed: 1, percent: 33 });
  });

  it("reports 0% for an empty roadmap instead of dividing by zero", () => {
    expect(roadmapProgress([])).toEqual({ total: 0, done: 0, missed: 0, percent: 0 });
  });
});

describe("applyReroute", () => {
  it("keeps done milestones, replaces the rest and sorts by due date", () => {
    const current = [
      ms("done-1", "2026-05-01", "done"),
      ms("old-todo", "2026-06-01"),
      ms("old-missed", "2026-06-02", "missed"),
    ];
    const replacement = [ms("new-late", "2026-09-01"), ms("new-early", "2026-07-01")];

    const result = applyReroute(current, replacement);

    expect(result.map((m) => m.id)).toEqual(["done-1", "new-early", "new-late"]);
  });

  it("never exceeds 50 milestones", () => {
    const replacement = Array.from({ length: 60 }, (_, i) => ms(`n${i}`, addDays("2026-01-01", i)));

    expect(applyReroute([], replacement)).toHaveLength(50);
  });
});

describe("sprintToMilestones", () => {
  const sprint = [
    { week: 1, focus: "SQL", deliverable: "Schema" },
    { week: 2, focus: "APIs", deliverable: "Endpoint" },
  ];

  it("schedules one milestone per sprint week, seven days apart from the start", () => {
    const result = sprintToMilestones({
      sprint,
      role: "Backend Intern",
      skills: ["SQL"],
      startDate: "2026-01-01",
      makeId: (w) => `w${w}`,
    });

    expect(result.map((m) => [m.id, m.dueDate, m.status])).toEqual([
      ["w1", "2026-01-08", "todo"],
      ["w2", "2026-01-15", "todo"],
    ]);
    expect(result[0].title).toBe("Backend Intern sprint · Week 1: SQL — Schema");
  });

  it("limits attached skills to five", () => {
    const skills = ["a", "b", "c", "d", "e", "f", "g"];

    const [first] = sprintToMilestones({
      sprint,
      role: "Role",
      skills,
      startDate: "2026-01-01",
      makeId: String,
    });

    expect(first.skills).toEqual(["a", "b", "c", "d", "e"]);
  });
});
