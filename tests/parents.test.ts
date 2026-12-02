import { describe, expect, it } from "vitest";
import { buildParentBriefPrompt } from "@/lib/features/parents/prompts";
import {
  parentBriefToSpeech,
  ParentBriefRequestSchema,
  type ParentBrief,
  type ParentBriefRequest,
} from "@/lib/features/parents/schemas";

const brief: ParentBrief = {
  headline: "HEADLINE",
  summary: "SUMMARY",
  costAndReturn: "COST",
  jobSecurity: "SECURITY",
  fearsAnswered: [
    { fear: "FEAR1", answer: "ANSWER1" },
    { fear: "FEAR2", answer: "ANSWER2" },
  ],
  howParentsCanHelp: ["HELP1", "HELP2"],
  honestRisks: "RISKS",
};

const requestInput = {
  studentName: "Priya",
  language: "en",
  future: {
    title: "MBBS Doctor",
    streamOrDegree: "BiPC → MBBS",
    keyExams: ["NEET"],
    estimatedCostInr: "Approx. ₹5–15 lakh",
    yearsToEarning: 9,
    salaryRangeInr: "Approx. ₹6–12 LPA",
    riskLevel: "medium",
    dayInLifeAt25: "Hospital rounds.",
  },
};

function parseRequest(overrides: Record<string, unknown> = {}): ParentBriefRequest {
  return ParentBriefRequestSchema.parse({ ...requestInput, ...overrides });
}

describe("parentBriefToSpeech", () => {
  it("joins every field of the brief in reading order", () => {
    const speech = parentBriefToSpeech(brief);

    expect(speech).toBe(
      "HEADLINE. SUMMARY. COST. SECURITY. FEAR1. ANSWER1. FEAR2. ANSWER2. HELP1. HELP2. RISKS"
    );
  });
});

describe("ParentBriefRequestSchema", () => {
  it("defaults concern to an empty string", () => {
    expect(parseRequest().concern).toBe("");
  });

  it("trims the concern", () => {
    expect(parseRequest({ concern: "  cost  " }).concern).toBe("cost");
  });
});

describe("buildParentBriefPrompt", () => {
  it("asks for Telugu written in Telugu script when the language is te", () => {
    const prompt = buildParentBriefPrompt(parseRequest({ language: "te" }));

    expect(prompt).toContain("Telugu written in Telugu script");
  });

  it("wraps a stated concern in parents_main_worry delimiters", () => {
    const prompt = buildParentBriefPrompt(parseRequest({ concern: "Is it too expensive?" }));

    expect(prompt).toContain("<<<parents_main_worry>>>\nIs it too expensive?\n<<<end>>>");
  });

  it("omits the worry block when no concern is given", () => {
    const prompt = buildParentBriefPrompt(parseRequest());

    expect(prompt).not.toContain("parents_main_worry");
    expect(prompt).toContain("have not stated a specific worry");
  });
});
