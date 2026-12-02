// @vitest-environment jsdom
import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BaseCamp } from "@/components/base-camp/BaseCamp";
import { DEMO_PERSONAS, EMPTY_PROFILE } from "@/lib/demo";
import { ProfileProvider, STORAGE_KEY } from "@/lib/store";

const PLAN = {
  focus: "Ship the API project",
  tasks: [
    { title: "Write the README", minutes: 25, why: "Recruiters read it first.", href: "/proof" },
  ],
};

function renderBaseCamp(profile: object) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  return render(
    <ProfileProvider>
      <BaseCamp />
    </ProfileProvider>
  );
}

describe("BaseCamp", () => {
  beforeEach(() => window.localStorage.clear());
  afterEach(() => vi.unstubAllGlobals());

  it("sends a new student to their profile first", () => {
    renderBaseCamp(EMPTY_PROFILE);
    expect(screen.getByRole("link", { name: /Continue to My Profile/ })).toHaveAttribute(
      "href",
      "/onboard"
    );
    expect(screen.getByText(/Nothing due in the next two weeks/)).toBeInTheDocument();
  });

  it("plans today for the chosen time and links each task to its chapter", async () => {
    const fetchMock = vi.fn<typeof fetch>(
      async () => new Response(JSON.stringify({ ok: true, plan: PLAN }), { status: 200 })
    );
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();
    renderBaseCamp(DEMO_PERSONAS.arjun);

    await user.click(screen.getByRole("button", { name: "1 hr" }));
    expect(screen.getByRole("button", { name: "1 hr" })).toHaveAttribute("aria-pressed", "true");
    await user.click(screen.getByRole("button", { name: "Plan my 1 hr" }));

    expect(await screen.findByText("Write the README")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Open Proof of Work" })).toHaveAttribute(
      "href",
      "/proof"
    );
    expect(JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body)).minutes).toBe(60);
    await waitFor(() => {
      const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "{}");
      expect(saved.activityLog[0].action).toBe("Planned today");
    });
  });
});
