// @vitest-environment jsdom
import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { VivaRunner } from "@/components/proof/VivaRunner";

const questions = [
  {
    question: "Why useMemo here?",
    file: "app.tsx",
    snippet: "const x = useMemo(f, []);",
    skill: "React",
  },
  { question: "What does this query do?", file: "db.ts", snippet: "", skill: "SQL" },
];

/** Fake /api/proof that grades each answer with the next score in the list. */
function stubGrades(scores: number[]) {
  let call = 0;
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => {
      const score = scores[call++];
      const grade = { score, verdict: "pass", feedback: "Clear.", tip: "Mention trade-offs." };
      return new Response(JSON.stringify({ ok: true, kind: "viva", grade }), { status: 200 });
    })
  );
}

afterEach(() => vi.unstubAllGlobals());

describe("VivaRunner", () => {
  it("grades each answer, moves to the next question and reports all scores", async () => {
    stubGrades([90, 60]);
    const onComplete = vi.fn();
    render(<VivaRunner questions={questions} speechLang="en-IN" onComplete={onComplete} />);

    expect(screen.getByRole("heading", { name: "Why useMemo here?" })).toBeInTheDocument();
    expect(screen.getByText("const x = useMemo(f, []);")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Submit answer" })).toBeDisabled();

    await userEvent.type(screen.getByLabelText(/Your answer/), "Avoids recomputing");
    await userEvent.click(screen.getByRole("button", { name: "Submit answer" }));
    expect(await screen.findByText("PASS · 90/100")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Next question" }));
    expect(screen.getByRole("heading", { name: "What does this query do?" })).toBeInTheDocument();
    expect(screen.getByLabelText(/Your answer/)).toHaveValue("");

    await userEvent.type(screen.getByLabelText(/Your answer/), "Joins users");
    await userEvent.click(screen.getByRole("button", { name: "Submit answer" }));
    await userEvent.click(await screen.findByRole("button", { name: "Finish viva" }));

    expect(onComplete).toHaveBeenCalledWith([90, 60]);
  });

  it("renders nothing when there are no questions", () => {
    const { container } = render(
      <VivaRunner questions={[]} speechLang="en-IN" onComplete={vi.fn()} />
    );
    expect(container).toBeEmptyDOMElement();
  });
});
