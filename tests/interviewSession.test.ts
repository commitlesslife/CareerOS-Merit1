import { describe, expect, it } from "vitest";
import { DEMO_PERSONAS } from "@/lib/demo";
import {
  INITIAL_INTERVIEW,
  interviewPhase,
  mockInterviewReducer,
  scoreTone,
  type MockInterviewState,
} from "@/lib/features/interview/session";
import { suggestTargetRole } from "@/lib/features/target-role";

const question = {
  question: "Why this role?",
  kind: "behavioural" as const,
  lookFor: "Motivation",
};
const answer = {
  question: "Why this role?",
  kind: "behavioural" as const,
  answer: "Because I enjoy building things people use.",
  score: 6,
  strengths: [],
  improvements: [],
  modelAnswer: "Link your motivation to a concrete project.",
};

function started(count: number): MockInterviewState {
  return mockInterviewReducer(INITIAL_INTERVIEW, {
    type: "started",
    questions: Array.from({ length: count }, () => question),
  });
}

describe("mock interview state machine", () => {
  it("moves setup → answering → reviewing → summary", () => {
    let state = INITIAL_INTERVIEW;
    expect(interviewPhase(state)).toBe("setup");

    state = started(1);
    expect(interviewPhase(state)).toBe("answering");

    state = mockInterviewReducer(state, { type: "answered", answer });
    expect(interviewPhase(state)).toBe("reviewing");

    state = mockInterviewReducer(state, { type: "advanced" });
    expect(interviewPhase(state)).toBe("summary");
  });

  it("replaces rather than duplicates an answer for the same question", () => {
    let state = mockInterviewReducer(started(2), { type: "answered", answer });
    state = mockInterviewReducer(state, { type: "answered", answer: { ...answer, score: 9 } });
    expect(state.answers).toHaveLength(1);
    expect(state.answers[0].score).toBe(9);
  });

  it("resets back to setup", () => {
    const state = mockInterviewReducer(started(3), { type: "reset" });
    expect(state).toEqual(INITIAL_INTERVIEW);
  });
});

describe("suggestTargetRole", () => {
  it("prefers the latest gap report, then the chosen path", () => {
    const arjun = DEMO_PERSONAS.arjun;
    expect(
      suggestTargetRole({ ...arjun, gapReports: [{ targetRole: "Data Analyst" } as never] })
    ).toBe("Data Analyst");
    expect(suggestTargetRole({ gapReports: [], chosenPath: "MBBS" })).toBe("MBBS");
    expect(suggestTargetRole({ gapReports: [], chosenPath: "" })).toBe("");
  });
});

describe("scoreTone", () => {
  it("maps scores to ready, close and practise-first bands", () => {
    expect(scoreTone(9)).toBe("emerald");
    expect(scoreTone(5)).toBe("amber");
    expect(scoreTone(3)).toBe("rose");
  });
});
