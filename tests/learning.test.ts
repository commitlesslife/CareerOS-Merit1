import { describe, expect, it } from "vitest";
import { matchOpportunities } from "@/lib/features/agent/matching";
import { LEARNING_CATALOG } from "@/lib/features/learning/catalog";
import { recommendLearning } from "@/lib/features/learning/recommend";
import { recommendRoles } from "@/lib/features/test-drive/roles";
import { getAllKnowledge, type KnowledgeItem } from "@/lib/knowledge";
import type { StudentProfile } from "@/lib/types";

type Learner = Parameters<typeof recommendLearning>[0];

function learner(overrides: Partial<Learner> = {}): Learner {
  return {
    educationLevel: "undergrad",
    interests: [],
    favouriteSubjects: [],
    skills: [],
    chosenPath: "",
    gapReports: [],
    ...overrides,
  };
}

function resource(id: string, tags: string[]): KnowledgeItem {
  return {
    id,
    title: id,
    description: "",
    eligibility: "",
    tags,
    deadline: "Rolling",
    link: `https://example.com/${id}`,
    category: "learning",
  };
}

describe("recommendLearning", () => {
  it("only suggests resources open to the student's stage", () => {
    const catalog = [
      resource("school", ["course", "class10", "maths"]),
      resource("college", ["course", "undergrad", "maths"]),
    ];
    const picks = recommendLearning(
      learner({ educationLevel: "class10", interests: ["Maths"] }),
      catalog
    );
    expect(picks.map((p) => p.item.id)).toEqual(["school"]);
  });

  it("ranks a skill gap from the last job check above a plain interest", () => {
    const catalog = [
      resource("interest", ["course", "undergrad", "design"]),
      resource("gap", ["certification", "undergrad", "sql"]),
    ];
    const gapReport = { missingSkills: ["SQL"] } as StudentProfile["gapReports"][number];
    const picks = recommendLearning(
      learner({ interests: ["Design"], gapReports: [gapReport] }),
      catalog
    );
    expect(picks.map((p) => p.item.id)).toEqual(["gap", "interest"]);
    expect(picks[0]?.kinds).toEqual(["certification"]);
    expect(picks[0]?.reasons[0]).toBe("Builds SQL, which you are working on");
  });

  it("suggests nothing when it has no reason to", () => {
    expect(recommendLearning(learner(), [resource("x", ["course", "undergrad"])])).toEqual([]);
  });

  it("finds real courses for a Class 10 student who likes science", () => {
    const picks = recommendLearning(
      learner({ educationLevel: "class10", interests: ["Science"] }),
      LEARNING_CATALOG
    );
    expect(picks.length).toBeGreaterThan(0);
    expect(picks.every((p) => p.item.tags.includes("class10"))).toBe(true);
  });
});

describe("opportunity catalog coverage", () => {
  const profile = {
    educationLevel: "undergrad" as const,
    interests: ["Coding", "Python"],
    favouriteSubjects: [],
    strengths: [],
    skills: [],
    chosenPath: "",
  };

  it("matches open source, competitions and events, not just hackathons", () => {
    const types = new Set(
      matchOpportunities(profile, getAllKnowledge(), "2026-12-03", 40).map((m) => m.type)
    );
    expect(types).toContain("open-source");
    expect(types).toContain("competition");
    expect(types).toContain("event");
  });
});

describe("emerging careers", () => {
  it("can recommend an emerging role from matching interests", () => {
    const [top] = recommendRoles({
      interests: ["Climate", "Environment"],
      strengths: [],
      favouriteSubjects: ["Geography"],
    });
    expect(top?.role.id).toBe("climate-analyst");
    expect(top?.role.emerging).toBe(true);
  });
});
