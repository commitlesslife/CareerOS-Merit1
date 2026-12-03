// @vitest-environment jsdom
import React from "react";
import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import OnboardPage from "@/app/onboard/page";
import { DEMO_PERSONAS, EMPTY_PROFILE } from "@/lib/demo";
import { ProfileProvider, STORAGE_KEY } from "@/lib/store";

vi.mock("next/navigation", () => ({
  usePathname: () => "/onboard",
  useRouter: () => ({ push: vi.fn() }),
}));

function renderOnboard(profile: object) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  return render(
    <ProfileProvider>
      <OnboardPage />
    </ProfileProvider>
  );
}

describe("onboarding page", () => {
  beforeEach(() => window.localStorage.clear());

  it("starts blank instead of showing a demo student's answers", () => {
    renderOnboard(DEMO_PERSONAS.priya);
    expect(screen.getByLabelText("Your name")).toHaveValue("");
  });

  it("keeps the student's own answers when they come back", () => {
    renderOnboard({ ...EMPTY_PROFILE, id: "student-ravi", name: "Ravi" });
    expect(screen.getByLabelText("Your name")).toHaveValue("Ravi");
  });

  it("is a focused flow without the route rail or demo switcher", () => {
    renderOnboard(EMPTY_PROFILE);
    expect(screen.queryByRole("group", { name: "Demo student" })).not.toBeInTheDocument();
    expect(screen.queryByRole("navigation", { name: "Main navigation" })).not.toBeInTheDocument();
    expect(screen.queryByRole("navigation", { name: "Mobile navigation" })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Save and exit" })).toHaveAttribute(
      "href",
      "/base-camp"
    );
  });
});
