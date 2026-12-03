// @vitest-environment jsdom
import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { InterestQuiz } from "@/components/onboard/InterestQuiz";
import {
  INTEREST_TYPES,
  QUIZ_STATEMENTS,
  mergeChoices,
  scoreInterestQuiz,
} from "@/lib/features/interest-quiz";
import { INTEREST_OPTIONS, STRENGTH_OPTIONS, SUBJECT_OPTIONS } from "@/lib/features/onboarding";

describe("scoreInterestQuiz", () => {
  it("asks two statements for each of the six RIASEC types", () => {
    for (const type of Object.keys(INTEREST_TYPES)) {
      expect(QUIZ_STATEMENTS.filter((s) => s.type === type)).toHaveLength(2);
    }
  });

  it("only suggests options the onboarding pick-lists offer", () => {
    for (const info of Object.values(INTEREST_TYPES)) {
      for (const i of info.interests) expect(INTEREST_OPTIONS).toContain(i);
      for (const s of info.strengths) expect(STRENGTH_OPTIONS).toContain(s);
      for (const s of info.subjects) expect(SUBJECT_OPTIONS).toContain(s);
    }
  });

  it("ranks the most-ticked types first", () => {
    const result = scoreInterestQuiz(new Set(["why", "puzzle", "teach"]));
    expect(result.types).toEqual(["investigative", "social"]);
    expect(result.interests).toContain("Science experiments");
    expect(result.strengths).toContain("Good with people");
  });

  it("returns nothing when nothing is ticked", () => {
    expect(scoreInterestQuiz(new Set()).types).toEqual([]);
  });

  it("merges suggestions without duplicates", () => {
    expect(mergeChoices(["Coding", "biology"], ["Biology", "Writing"])).toEqual([
      "Coding",
      "biology",
      "Writing",
    ]);
  });
});

describe("InterestQuiz", () => {
  it("shows the result and hands it to the form", () => {
    const onApply = vi.fn();
    render(<InterestQuiz onApply={onApply} />);
    expect(screen.getByText(/Tick at least one statement/)).toBeInTheDocument();

    fireEvent.click(
      screen.getByLabelText("I lose track of time drawing, writing or making music.")
    );
    expect(screen.getByText("Creator")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /^Add Drawing & art/ }));
    expect(onApply).toHaveBeenCalledWith(expect.objectContaining({ types: ["artistic"] }));
    expect(screen.getByText(/Added to your answers/)).toBeInTheDocument();
  });
});
