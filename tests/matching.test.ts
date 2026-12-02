import { describe, expect, it } from "vitest";
import { matchOpportunities, toOpportunity } from "@/lib/features/agent/matching";
import type { KnowledgeItem } from "@/lib/knowledge";
import type { StudentProfile } from "@/lib/types";

const today = "2026-06-01";

function item(id: string, tags: string[], deadline = "Rolling"): KnowledgeItem {
  return {
    id,
    title: `Title ${id}`,
    description: "",
    eligibility: "",
    tags,
    deadline,
    link: `https://example.com/${id}`,
    category: "opportunity",
  };
}

type Student = Parameters<typeof matchOpportunities>[0];

function student(overrides: Partial<Student> = {}): Student {
  return {
    educationLevel: "undergrad",
    interests: [],
    favouriteSubjects: [],
    strengths: [],
    skills: [] as StudentProfile["skills"],
    chosenPath: "",
    ...overrides,
  };
}

describe("matchOpportunities", () => {
  it("filters by stage: a class10 student does not see undergrad-only items", () => {
    const catalog = [
      item("college", ["hackathon", "undergrad"]),
      item("school", ["exam", "class10"]),
    ];

    const result = matchOpportunities(student({ educationLevel: "class10" }), catalog, today);

    expect(result.map((m) => m.item.id)).toEqual(["school"]);
  });

  it("ignores non-opportunity items and items without a known type tag", () => {
    const stream = { ...item("stream", ["hackathon", "undergrad"]), category: "stream" as const };
    const untyped = item("untyped", ["undergrad"]);

    expect(matchOpportunities(student(), [stream, untyped], today)).toEqual([]);
  });

  it("gives a base score and eligibility reason when nothing else matches", () => {
    const [match] = matchOpportunities(student(), [item("a", ["internship", "undergrad"])], today);

    expect(match).toMatchObject({ type: "internship", score: 30 });
    expect(match.reasons).toEqual(["Open to your current stage"]);
  });

  it("boosts by interest overlap (+12 per tag) and explains why", () => {
    const catalog = [item("ai", ["hackathon", "undergrad", "robotics"])];

    const [match] = matchOpportunities(student({ interests: ["Robotics"] }), catalog, today);

    expect(match.score).toBe(42);
    expect(match.reasons).toContain("Matches your interest in robotics");
  });

  it("uses the chosen path and favourite subjects as interest signals", () => {
    const catalog = [item("a", ["scholarship", "undergrad", "biology", "design"])];

    const [match] = matchOpportunities(
      student({ favouriteSubjects: ["Biology"], chosenPath: "UX Design" }),
      catalog,
      today
    );

    expect(match.score).toBe(30 + 24);
  });

  it("scores verified skills higher than self-reported ones", () => {
    const catalog = [item("py", ["hackathon", "undergrad", "python"])];
    const verified = student({ skills: [{ name: "Python", level: 60, verified: true }] });
    const selfReported = student({ skills: [{ name: "Python", level: 60, verified: false }] });

    const [v] = matchOpportunities(verified, catalog, today);
    const [s] = matchOpportunities(selfReported, catalog, today);

    expect(v.score).toBe(45);
    expect(s.score).toBe(38);
    expect(v.reasons).toContain("Uses your verified python skills");
    expect(s.reasons).toContain("Uses python");
  });

  it("caps the skill boost at 30", () => {
    const catalog = [item("x", ["hackathon", "undergrad", "python", "sql", "react"])];
    const skills = ["python", "sql", "react"].map((name) => ({ name, level: 50, verified: true }));

    const [match] = matchOpportunities(student({ skills }), catalog, today);

    expect(match.score).toBe(60);
  });

  it("excludes past deadlines but keeps today's deadline", () => {
    const catalog = [
      item("past", ["hackathon", "undergrad"], "2026-05-31"),
      item("today", ["hackathon", "undergrad"], "2026-06-01"),
    ];

    const result = matchOpportunities(student(), catalog, today);

    expect(result.map((m) => m.item.id)).toEqual(["today"]);
  });

  it("adds an urgency bonus for deadlines within 30 days only", () => {
    const catalog = [
      item("soon", ["hackathon", "undergrad"], "2026-06-11"),
      item("later", ["hackathon", "undergrad"], "2026-08-01"),
    ];

    const result = matchOpportunities(student(), catalog, today);
    const byId = Object.fromEntries(result.map((m) => [m.item.id, m]));

    expect(byId.soon.score).toBe(40);
    expect(byId.soon.reasons).toContain("Deadline in 10 days");
    expect(byId.later.score).toBe(30);
  });

  it("uses the singular form for a one-day deadline", () => {
    const [match] = matchOpportunities(
      student(),
      [item("a", ["hackathon", "undergrad"], "2026-06-02")],
      today
    );

    expect(match.reasons).toContain("Deadline in 1 day");
  });

  it("sorts by score and respects the limit", () => {
    const catalog = [
      item("plain", ["hackathon", "undergrad"]),
      item("match", ["hackathon", "undergrad", "ai"]),
      item("other", ["hackathon", "undergrad"]),
    ];

    const result = matchOpportunities(student({ interests: ["ai"] }), catalog, today, 2);

    expect(result.map((m) => m.item.id)).toEqual(["match", "other"]);
  });
});

describe("toOpportunity", () => {
  it("maps catalog fields and starts as a suggestion", () => {
    const [match] = matchOpportunities(
      student({ interests: ["ai"] }),
      [item("a", ["hackathon", "undergrad", "ai"], "2026-06-11")],
      today
    );

    expect(toOpportunity(match)).toEqual({
      id: "a",
      title: "Title a",
      type: "hackathon",
      deadline: "2026-06-11",
      link: "https://example.com/a",
      matchScore: 52,
      matchReason: match.reasons.join(" · "),
      status: "suggested",
    });
  });
});
