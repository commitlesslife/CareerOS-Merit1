// @vitest-environment jsdom
import React from "react";
import { act, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { DemoBanner } from "@/components/shell/DemoBanner";
import { DEMO_PERSONAS, EMPTY_PROFILE } from "@/lib/demo";
import { OWN_PROFILE_KEY, isOwnWork, takeOwnProfile } from "@/lib/demo-session";
import { ProfileProvider, STORAGE_KEY, useProfile } from "@/lib/store";
import type { StudentProfile } from "@/lib/types";

vi.mock("next/navigation", () => ({ usePathname: () => "/base-camp" }));

const OWN: StudentProfile = {
  ...EMPTY_PROFILE,
  id: "student-ravi",
  name: "Ravi",
  interests: ["Coding"],
};

function Probe() {
  const { profile, loadDemo } = useProfile();
  return (
    <div>
      <span data-testid="name">{profile.name}</span>
      <button type="button" onClick={() => loadDemo("arjun")}>
        Load Arjun
      </button>
      <DemoBanner />
    </div>
  );
}

const renderProbe = () =>
  render(
    <ProfileProvider>
      <Probe />
    </ProfileProvider>
  );

describe("demo session helpers", () => {
  beforeEach(() => window.localStorage.clear());

  it("treats only a filled-in, non-demo profile as the student's own work", () => {
    expect(isOwnWork(OWN)).toBe(true);
    expect(isOwnWork(EMPTY_PROFILE)).toBe(false);
    expect(isOwnWork(DEMO_PERSONAS.priya)).toBe(false);
  });

  it("ignores a damaged saved profile", () => {
    window.localStorage.setItem(OWN_PROFILE_KEY, "{broken");
    expect(takeOwnProfile(window.localStorage)).toBeNull();
    expect(window.localStorage.getItem(OWN_PROFILE_KEY)).toBeNull();
  });
});

describe("opening a demo", () => {
  beforeEach(() => window.localStorage.clear());

  it("keeps the student's own profile and restores it exactly on exit", () => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(OWN));
    renderProbe();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();

    act(() => screen.getByText("Load Arjun").click());
    expect(screen.getByTestId("name").textContent).toBe("Arjun Kumar");
    expect(screen.getByRole("status")).toHaveTextContent("sample student, Arjun Kumar");

    act(() => screen.getByRole("button", { name: "Back to my profile" }).click());
    expect(screen.getByTestId("name").textContent).toBe("Ravi");
    expect(JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "{}")).toEqual(
      expect.objectContaining({ id: "student-ravi", interests: ["Coding"] })
    );
    expect(window.localStorage.getItem(OWN_PROFILE_KEY)).toBeNull();
  });

  it("offers a fresh start when there is no profile of their own", () => {
    renderProbe();
    act(() => screen.getByText("Load Arjun").click());
    const start = screen.getByRole("link", { name: "Start my own" });
    expect(start).toHaveAttribute("href", "/onboard");

    act(() => start.click());
    expect(screen.getByTestId("name").textContent).toBe("");
  });
});
