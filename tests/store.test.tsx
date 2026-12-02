// @vitest-environment jsdom
import React from "react";
import { act, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { ProfileProvider, STORAGE_KEY, useProfile } from "@/lib/store";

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
});
