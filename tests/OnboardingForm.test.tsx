// @vitest-environment jsdom
import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { OnboardingForm } from "@/components/onboard/OnboardingForm";
import { fieldErrorsFrom, isCollegeStage } from "@/components/onboard/steps/useOnboardingForm";
import type { OnboardingInput } from "@/lib/features/onboarding";
import { ONBOARDING_STEPS } from "@/lib/features/onboarding-steps";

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

const continueButton = () => screen.getByRole("button", { name: "Continue" });

function fillAboutYou() {
  fireEvent.change(screen.getByLabelText("Your name"), { target: { value: "Ravi" } });
  fireEvent.change(screen.getByLabelText("Age"), { target: { value: "16" } });
  fireEvent.change(screen.getByLabelText("State"), { target: { value: "Telangana" } });
  fireEvent.click(continueButton());
}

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
  it("starts on step 1 and will not move on until it is valid", () => {
    render(<OnboardingForm initial={blank} onSubmit={vi.fn()} />);
    expect(screen.getByText(/Step 1 of 4/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Back" })).toBeDisabled();

    fireEvent.click(continueButton());

    expect(screen.getByText("Please fix these before continuing")).toBeInTheDocument();
    expect(screen.getByLabelText("Your name")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByText(/Step 1 of 4/)).toBeInTheDocument();
  });

  it("moves focus to the next step's heading so it is announced", () => {
    render(<OnboardingForm initial={blank} onSubmit={vi.fn()} />);
    fillAboutYou();
    expect(screen.getByRole("heading", { name: ONBOARDING_STEPS[1]?.title })).toHaveFocus();
  });

  it("suggests cities for the chosen state", () => {
    const { container } = render(<OnboardingForm initial={blank} onSubmit={vi.fn()} />);
    fireEvent.change(screen.getByLabelText("State"), { target: { value: "Telangana" } });
    const options = [...container.querySelectorAll("datalist option")].map((o) =>
      o.getAttribute("value")
    );
    expect(options).toContain("Hyderabad");
  });

  it("shows the pick-lists that fit the chosen stage and composes the branch", () => {
    render(<OnboardingForm initial={blank} onSubmit={vi.fn()} />);
    fillAboutYou();
    expect(screen.getByText(/Step 2 of 4/)).toBeInTheDocument();
    expect(screen.getByLabelText("Board")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /In college/ }));
    expect(screen.getByRole("button", { name: /In college/ })).toHaveAttribute(
      "aria-pressed",
      "true"
    );
    fireEvent.change(screen.getByLabelText("Degree"), { target: { value: "B.Tech" } });
    fireEvent.change(screen.getByLabelText("Branch"), { target: { value: "CSE" } });
    fireEvent.change(screen.getByLabelText("Year"), { target: { value: "3rd Year" } });

    expect(screen.getByText("B.Tech CSE (3rd Year)")).toBeInTheDocument();
    expect(screen.getByLabelText(/College/)).toBeInTheDocument();
  });

  it("goes back without losing answers", () => {
    render(<OnboardingForm initial={blank} onSubmit={vi.fn()} />);
    fillAboutYou();
    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    expect(screen.getByLabelText("Your name")).toHaveValue("Ravi");
    expect(screen.queryByText("Please fix these before continuing")).not.toBeInTheDocument();
  });

  it("walks all four steps and submits the parsed profile", () => {
    const onSubmit = vi.fn();
    render(<OnboardingForm initial={blank} onSubmit={onSubmit} />);
    fillAboutYou();
    fireEvent.change(screen.getByLabelText("Board"), { target: { value: "CBSE" } });
    fireEvent.click(continueButton());

    fireEvent.click(continueButton());
    expect(screen.getByText("Please fix these before continuing")).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole("button", { name: "Biology" })[0]);
    fireEvent.click(continueButton());

    expect(screen.getByText(/Step 4 of 4/)).toBeInTheDocument();
    expect(screen.queryByLabelText(/GitHub username/)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Find scholarships" }));
    fireEvent.click(screen.getByRole("button", { name: /Save & start/ }));

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        name: "Ravi",
        age: 16,
        state: "Telangana",
        branch: "CBSE (Class 10 completed)",
        interests: ["Biology"],
        goals: "Find scholarships",
      })
    );
  });
});
