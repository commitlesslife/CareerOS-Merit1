import type { StudentProfile } from "@/lib/types";
import type { InterviewAnswer } from "./records";
import type { InterviewQuestion } from "./schemas";

/** Where the student is in a mock interview. */
export type InterviewPhase = "setup" | "answering" | "reviewing" | "summary";

export interface MockInterviewState {
  questions: InterviewQuestion[];
  /** Index of the question being answered or reviewed. */
  index: number;
  answers: InterviewAnswer[];
}

export type MockInterviewAction =
  | { type: "started"; questions: InterviewQuestion[] }
  | { type: "answered"; answer: InterviewAnswer }
  | { type: "advanced" }
  | { type: "reset" };

export const INITIAL_INTERVIEW: MockInterviewState = { questions: [], index: 0, answers: [] };

/** Pure state transitions for one mock interview. */
export function mockInterviewReducer(
  state: MockInterviewState,
  action: MockInterviewAction
): MockInterviewState {
  switch (action.type) {
    case "started":
      return { questions: action.questions, index: 0, answers: [] };
    case "answered":
      return { ...state, answers: [...state.answers.slice(0, state.index), action.answer] };
    case "advanced":
      return { ...state, index: state.index + 1 };
    case "reset":
      return INITIAL_INTERVIEW;
  }
}

/** Derives the phase from state, so the UI can never show an impossible combination. */
export function interviewPhase(state: MockInterviewState): InterviewPhase {
  if (state.questions.length === 0) return "setup";
  if (state.index >= state.questions.length) return "summary";
  return state.answers.length > state.index ? "reviewing" : "answering";
}

/** Best guess at the role to practise for: the latest gap report, then the chosen path. */
export function suggestTargetRole(profile: Pick<StudentProfile, "gapReports" | "chosenPath">) {
  return profile.gapReports[0]?.targetRole ?? profile.chosenPath ?? "";
}

/** Badge colour for a 0–10 score: ready, close, or practise first. */
export function scoreTone(score: number): "emerald" | "amber" | "rose" {
  if (score >= 8) return "emerald";
  if (score >= 5) return "amber";
  return "rose";
}
