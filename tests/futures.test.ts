import { beforeEach, describe, expect, it, vi } from "vitest";
import { DEMO_PERSONAS } from "@/lib/demo";
import { toProfileBrief } from "@/lib/features/profile-brief";
import { buildFuturesPrompt, formatReferenceKnowledge } from "@/lib/features/futures/prompts";
import {
  FuturesComparisonSchema,
  FuturesRequestSchema,
  type FuturesComparison,
  type FutureProjection,
} from "@/lib/features/futures/schemas";
import { compareFutures } from "@/lib/features/futures/service";
import { suggestPaths } from "@/lib/features/futures/suggest";
import { generateJSON } from "@/lib/gemini";
import type { KnowledgeItem } from "@/lib/knowledge";
import type { StudentProfile, TestDriveResult } from "@/lib/types";

vi.mock("@/lib/gemini", () => ({ generateJSON: vi.fn() }));

const priya = DEMO_PERSONAS.priya;
const student = toProfileBrief(priya);

function projection(title: string): FutureProjection {
  return {
    title,
    streamOrDegree: "BiPC → degree",
    keyExams: ["NEET"],
    estimatedCostInr: "Approx. ₹4–12 lakh",
    yearsToEarning: 8,
    salaryRangeInr: "Approx. ₹6–15 LPA",
    riskLevel: "medium",
    fitScore: 80,
    fitReason: "Matches your interest in biology.",
    dayInLifeAt25: "You start the day with rounds.",
    timeline: [
      { age: 16, title: "Join Intermediate" },
      { age: 18, title: "Crack entrance exam" },
      { age: 22, title: "Finish degree" },
    ],
    pros: ["Respected", "Stable"],
    cons: ["Long", "Costly"],
    transferableSkills: ["Biology"],
  };
}

function comparison(titles: string[]): FuturesComparison {
  return {
    futures: titles.map(projection),
    verdict: "Test drive both first.",
    sharedSkills: ["Biology"],
    switchNote: "Easy to switch until Class 12.",
  };
}

function knowledgeItem(overrides: Partial<KnowledgeItem> = {}): KnowledgeItem {
  return {
    id: "k-1",
    title: "MBBS",
    description: "Medical degree.",
    eligibility: "BiPC with NEET",
    tags: ["medicine"],
    deadline: "",
    link: "",
    category: "career",
    ...overrides,
  };
}

describe("FuturesRequestSchema", () => {
  const request = (paths: string[]) => ({ student, paths });

  it("accepts two or three distinct paths", () => {
    expect(FuturesRequestSchema.safeParse(request(["MBBS", "B.Des"])).success).toBe(true);
    expect(FuturesRequestSchema.safeParse(request(["MBBS", "B.Des", "CA"])).success).toBe(true);
  });

  it("rejects a single path and more than three paths", () => {
    expect(FuturesRequestSchema.safeParse(request(["MBBS"])).success).toBe(false);
    expect(FuturesRequestSchema.safeParse(request(["MBBS", "B.Des", "CA", "Law"])).success).toBe(
      false
    );
  });

  it("rejects duplicate paths regardless of case", () => {
    expect(FuturesRequestSchema.safeParse(request(["MBBS", "mbbs"])).success).toBe(false);
  });
});

describe("FuturesComparisonSchema", () => {
  it("accepts a valid two-future comparison", () => {
    expect(FuturesComparisonSchema.safeParse(comparison(["MBBS", "B.Des"])).success).toBe(true);
  });

  it("rejects a comparison with a single future", () => {
    expect(FuturesComparisonSchema.safeParse(comparison(["MBBS"])).success).toBe(false);
  });
});

describe("futures prompts", () => {
  it("returns an empty string when there is no reference knowledge", () => {
    expect(formatReferenceKnowledge([])).toBe("");
  });

  it("wraps reference knowledge in a delimited block", () => {
    const block = formatReferenceKnowledge([knowledgeItem()]);

    expect(block.startsWith("<<<reference_knowledge>>>")).toBe(true);
    expect(block).toContain("[career] MBBS: Medical degree. Eligibility: BiPC with NEET");
  });

  it("wraps each path in its own delimiters and includes the student's age", () => {
    const prompt = buildFuturesPrompt(student, ["MBBS", "B.Des"], []);

    expect(prompt).toContain("1. <<<path_1>>>\nMBBS\n<<<end>>>");
    expect(prompt).toContain("2. <<<path_2>>>\nB.Des\n<<<end>>>");
    expect(prompt).toContain(`current age (${student.age})`);
  });
});

describe("compareFutures", () => {
  const generate = vi.mocked(generateJSON);

  beforeEach(() => {
    generate.mockReset();
  });

  it("returns the generated comparison and grounds the prompt in the knowledge base", async () => {
    const result = comparison(["MBBS doctor", "B.Des"]);
    generate.mockResolvedValueOnce(result);

    const response = await compareFutures({ student, paths: ["MBBS doctor", "B.Des"] });

    expect(response).toEqual({ ok: true, comparison: result });
    const [prompt, schema] = generate.mock.calls[0];
    expect(prompt).toContain("<<<reference_knowledge>>>");
    expect(schema).toBe(FuturesComparisonSchema);
  });
});

describe("suggestPaths", () => {
  function drive(role: string, instinctScore: number): TestDriveResult {
    return {
      id: `td-${role}`,
      role,
      scenarioTitle: "Scenario",
      completedAt: "2026-12-01",
      instinctScore,
      summary: "Summary",
      strengthsObserved: [],
    };
  }

  function profile(overrides: Partial<StudentProfile>): StudentProfile {
    return { ...priya, testDriveResults: [], chosenPath: "", ...overrides };
  }

  it("orders Test Drive results by instinct score, highest first", () => {
    const paths = suggestPaths(
      profile({ testDriveResults: [drive("Lawyer", 40), drive("Pilot", 90)] })
    );

    expect(paths.slice(0, 2)).toEqual(["Pilot", "Lawyer"]);
  });

  it("includes the chosen path after Test Drive results", () => {
    const paths = suggestPaths(
      profile({ testDriveResults: [drive("Lawyer", 40)], chosenPath: "Architect" })
    );

    expect(paths.slice(0, 2)).toEqual(["Lawyer", "Architect"]);
  });

  it("de-duplicates paths case-insensitively", () => {
    const paths = suggestPaths(
      profile({
        testDriveResults: [drive("Lawyer", 40)],
        chosenPath: "lawyer",
        interests: [],
        strengths: [],
        favouriteSubjects: [],
      })
    );

    expect(paths).toEqual(["Lawyer"]);
  });

  it("falls back to interest-based recommendations and respects the limit", () => {
    const paths = suggestPaths(
      profile({ interests: ["coding", "computers"], strengths: [], favouriteSubjects: [] }),
      2
    );

    expect(paths).toHaveLength(2);
    expect(paths[0]).toBe("Software Engineer");
  });
});
