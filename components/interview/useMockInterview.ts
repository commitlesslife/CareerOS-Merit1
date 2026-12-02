"use client";

import { useReducer, useState } from "react";
import { makeEvent } from "@/lib/client/activity";
import { newId } from "@/lib/client/http";
import { useApiAction } from "@/lib/client/useApiAction";
import { sessionScore, type InterviewAnswer } from "@/lib/features/interview/records";
import type { InterviewRequest, InterviewResponse } from "@/lib/features/interview/schemas";
import {
  INITIAL_INTERVIEW,
  interviewPhase,
  mockInterviewReducer,
} from "@/lib/features/interview/session";
import { toProfileBrief } from "@/lib/features/profile-brief";
import { suggestTargetRole } from "@/lib/features/target-role";
import { useProfile } from "@/lib/store";

const MAX_SAVED_SESSIONS = 20;

/** State and actions for the Interview Coach: start, answer, review, save. */
export function useMockInterview() {
  const { profile, updateProfile } = useProfile();
  const api = useApiAction<InterviewRequest, InterviewResponse>("/api/interview");
  const [state, dispatch] = useReducer(mockInterviewReducer, INITIAL_INTERVIEW);
  const [roleInput, setRoleInput] = useState<string | null>(null);
  const targetRole = roleInput ?? suggestTargetRole(profile);
  const student = toProfileBrief(profile);

  const saveSession = (answers: InterviewAnswer[]) => {
    const session = { id: newId("iv"), targetRole, createdAt: new Date().toISOString(), answers };
    const detail = `${targetRole}: average ${sessionScore(session)}/10 over ${answers.length} questions.`;
    updateProfile({
      interviewSessions: [session, ...profile.interviewSessions].slice(0, MAX_SAVED_SESSIONS),
      activityLog: [
        makeEvent("Verifier", "Mock interview completed", detail),
        ...profile.activityLog,
      ],
    });
  };

  const start = async (jobDescription: string) => {
    const skills = profile.skills.map((s) => s.name);
    const res = await api.run({ action: "questions", student, targetRole, skills, jobDescription });
    if (res?.kind === "questions") dispatch({ type: "started", questions: res.questions });
  };

  const submit = async (answer: string) => {
    const question = state.questions[state.index];
    const res = await api.run({ action: "evaluate", student, targetRole, question, answer });
    if (res?.kind !== "feedback") return;
    const record = { question: question.question, kind: question.kind, answer, ...res.feedback };
    dispatch({ type: "answered", answer: record });
  };

  const advance = () => {
    if (state.index + 1 >= state.questions.length) saveSession(state.answers);
    dispatch({ type: "advanced" });
  };

  const restart = () => {
    api.reset();
    dispatch({ type: "reset" });
  };

  return {
    state,
    phase: interviewPhase(state),
    targetRole,
    setTargetRole: setRoleInput,
    pastSessions: profile.interviewSessions,
    loading: api.loading,
    error: api.error,
    start,
    submit,
    advance,
    restart,
  };
}

export type MockInterview = ReturnType<typeof useMockInterview>;
