// @vitest-environment jsdom
import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { OnboardingForm } from "@/components/onboard/OnboardingForm";
import { fieldErrorsFrom, isCollegeStage } from "@/components/onboard/steps/useOnboardingForm";
import type { OnboardingInput } from "@/lib/features/onboarding";

const blank: OnboardingInput = {
  name: "",
  age: Number.NaN,
  educationLevel: "class10",
  branch: "",
  college: "",
  city: "",
  state: "",
  language: "en",
  interests: [],
  strengths: [],
  favouriteSubjects: [],
  goals: "",
  githubUsername: "",
};

describe("onboarding form helpers", () => {
  it("keeps only the first message per field", () => {
    expect(
      fieldErrorsFrom([
        { path: ["name"], message: "Name first" },
        { path: ["name"], message: "Name second" },
        { path: ["age"], message: "Age" },
        { path: [], message: "Form-level" },
      ])
    ).toEqual({ name: "Name first", age: "Age" });
  });

  it("treats undergrad and graduate as college stages", () => {
    expect(isCollegeStage("undergrad")).toBe(true);
    expect(isCollegeStage("graduate")).toBe(true);
    expect(isCollegeStage("class10")).toBe(false);
    expect(isCollegeStage("intermediate")).toBe(false);
  });
});

describe("OnboardingForm", () => {
  it("lists validation errors and does not submit an empty form", () => {
    const onSubmit = vi.fn();
    render(<OnboardingForm initial={blank} onSubmit={onSubmit} />);

    fireEvent.click(screen.getByRole("button", { name: /Save & start/ }));

    expect(screen.getByText("Please fix these before continuing")).toBeInTheDocument();
    expect(screen.getByLabelText("Your name")).toHaveAttribute("aria-invalid", "true");
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("switches to college fields when a college stage is picked", () => {
    render(<OnboardingForm initial={blank} onSubmit={vi.fn()} />);
    expect(screen.getByLabelText("Board / stream")).toBeInTheDocument();
    expect(screen.queryByLabelText(/GitHub username/)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /In college/ }));

    expect(screen.getByRole("button", { name: /In college/ })).toHaveAttribute(
      "aria-pressed",
      "true"
    );
    expect(screen.getByLabelText("Degree & branch")).toBeInTheDocument();
    expect(screen.getByLabelText(/College/)).toBeInTheDocument();
    expect(screen.getByLabelText(/GitHub username/)).toBeInTheDocument();
  });

  it("submits the parsed profile once it is valid", () => {
    const onSubmit = vi.fn();
    render(<OnboardingForm initial={blank} onSubmit={onSubmit} />);

    fireEvent.change(screen.getByLabelText("Your name"), { target: { value: "Ravi" } });
    fireEvent.change(screen.getByLabelText("Age"), { target: { value: "16" } });
    fireEvent.click(screen.getAllByRole("button", { name: "Biology" })[0]);
    fireEvent.click(screen.getByRole("button", { name: /Save & start/ }));

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ name: "Ravi", age: 16, interests: ["Biology"] })
    );
  });
});
