// @vitest-environment jsdom
import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { InterviewCoach } from "@/components/interview/InterviewCoach";
import { ProfileProvider, STORAGE_KEY } from "@/lib/store";
import { DEMO_PERSONAS } from "@/lib/demo";

const QUESTION = {
  question: "Explain a REST API you built.",
  kind: "technical",
  lookFor: "Endpoints, auth and testing",
};
const FEEDBACK = {
  score: 8,
  strengths: ["Clear endpoint design"],
  improvements: ["Mention how you tested it"],
  modelAnswer: "Describe resources, auth with JWT, and your test strategy.",
};

/** Fake /api/interview: one question, then fixed feedback. */
function stubInterviewApi() {
  const fetchMock = vi.fn(async (_url: string, init: RequestInit) => {
    const body = JSON.parse(String(init.body)) as { action: string };
    const json =
      body.action === "questions"
        ? { ok: true, kind: "questions", questions: [QUESTION] }
        : { ok: true, kind: "feedback", feedback: FEEDBACK };
    return new Response(JSON.stringify(json), { status: 200 });
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

function renderCoach() {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(DEMO_PERSONAS.arjun));
  return render(
    <ProfileProvider>
      <InterviewCoach />
    </ProfileProvider>
  );
}

describe("InterviewCoach", () => {
  beforeEach(() => window.localStorage.clear());
  afterEach(() => vi.unstubAllGlobals());

  it("runs a full mock interview and saves the session to the profile", async () => {
    const fetchMock = stubInterviewApi();
    const user = userEvent.setup();
    renderCoach();

    await user.type(screen.getByLabelText(/Role you're interviewing for/), "Backend Intern");
    await user.click(screen.getByRole("button", { name: /Start mock interview/ }));

    expect(await screen.findByRole("heading", { name: QUESTION.question })).toBeInTheDocument();
    await user.type(
      screen.getByLabelText(/Your answer/),
      "I built a hostel complaint API with Express and JWT auth."
    );
    await user.click(screen.getByRole("button", { name: /Submit answer/ }));

    expect(await screen.findByText("Score 8/10")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /See my summary/ }));

    expect(await screen.findByText(/mock interview: 8\/10 average/)).toBeInTheDocument();
    await waitFor(() => {
      const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "{}");
      expect(saved.interviewSessions[0].answers[0].score).toBe(8);
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("does not submit an answer shorter than a sentence", async () => {
    stubInterviewApi();
    const user = userEvent.setup();
    renderCoach();

    await user.click(screen.getByRole("button", { name: /Start mock interview/ }));
    await screen.findByRole("heading", { name: QUESTION.question });
    await user.type(screen.getByLabelText(/Your answer/), "yes");

    expect(screen.getByRole("button", { name: /Submit answer/ })).toBeDisabled();
  });
});
