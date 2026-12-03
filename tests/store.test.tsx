// @vitest-environment jsdom
import React from "react";
import { act, render, renderHook, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { makeEvent } from "@/lib/client/activity";
import { EMPTY_PROFILE } from "@/lib/demo";
import { ProfileProvider, STORAGE_KEY, useProfile } from "@/lib/store";
import type { StudentProfile } from "@/lib/types";

function StoreProbe() {
  const { profile, loadDemo, resetProfile } = useProfile();
  return (
    <div>
      <span data-testid="profile-id">{profile.id}</span>
      <span data-testid="profile-name">{profile.name}</span>
      <button type="button" onClick={() => loadDemo("arjun")}>
        Load Arjun
      </button>
      <button type="button" onClick={() => resetProfile()}>
        Reset
      </button>
    </div>
  );
}

describe("ProfileProvider store", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("loadDemo persists to localStorage and resetProfile clears to empty profile", () => {
    render(
      <ProfileProvider>
        <StoreProbe />
      </ProfileProvider>
    );

    act(() => {
      screen.getByText("Load Arjun").click();
    });

    expect(screen.getByTestId("profile-id").textContent).toBe("demo-arjun");
    expect(window.localStorage.getItem(STORAGE_KEY)).toContain("Arjun Kumar");

    act(() => {
      screen.getByText("Reset").click();
    });

    expect(screen.getByTestId("profile-id").textContent).toBe("student-new");
    expect(screen.getByTestId("profile-name").textContent).toBe("");
  });

  it("recovers safely to empty profile when localStorage is corrupted", () => {
    window.localStorage.setItem(STORAGE_KEY, "{corrupted-json");
    render(
      <ProfileProvider>
        <StoreProbe />
      </ProfileProvider>
    );

    expect(screen.getByTestId("profile-id").textContent).toBe("student-new");
  });

  it("recordActivity builds on the saved profile, so back-to-back saves keep both", () => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(EMPTY_PROFILE));
    const { result } = renderHook(() => useProfile(), { wrapper: ProfileProvider });
    const api = result.current;
    const report = (id: string) =>
      ({
        id,
        targetRole: "SDE",
        hireabilityScore: 50,
        missingSkills: [],
        sprintWeeks: [],
      }) as unknown as StudentProfile["gapReports"][number];

    act(() => {
      // Both calls come from the same render, as they would after an await.
      api.recordActivity(makeEvent("Planner", "First", ""), (p) => ({
        gapReports: [report("a"), ...p.gapReports],
      }));
      api.recordActivity(makeEvent("Planner", "Second", ""), (p) => ({
        gapReports: [report("b"), ...p.gapReports],
      }));
    });

    const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "{}");
    expect(saved.gapReports.map((r: { id: string }) => r.id)).toEqual(["b", "a"]);
    expect(saved.activityLog.map((e: { action: string }) => e.action)).toEqual(["Second", "First"]);
  });
});
