// @vitest-environment jsdom
import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import GapPage from "@/app/gap/page";
import { DEMO_PERSONAS } from "@/lib/demo";
import type { GapAnalysis } from "@/lib/features/gap/schemas";
import { ProfileProvider, STORAGE_KEY } from "@/lib/store";

vi.mock("next/navigation", () => ({ usePathname: () => "/gap" }));

const ANALYSIS: GapAnalysis = {
  targetRole: "Backend Intern",
  company: "Acme",
  hireabilityScore: 55,
  verdict: "Close",
  matchedSkills: [{ skill: "Python", note: "Strong" }],
  missingSkills: [{ skill: "Docker", why: "Used daily", priority: "high" }],
  sprintWeeks: [1, 2, 3, 4].map((week) => ({
    week,
    focus: `Focus ${week}`,
    tasks: ["Task"],
    deliverable: `Deliverable ${week}`,
  })),
  resumeBullets: ["Built an API"],
  projectIdea: { title: "API", description: "An API", stack: ["Python"] },
} as GapAnalysis;

const saved = () => JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "{}");

describe("Gap Compiler page", () => {
  beforeEach(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(DEMO_PERSONAS.arjun));
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(JSON.stringify({ ok: true, analysis: ANALYSIS })))
    );
  });
  afterEach(() => vi.unstubAllGlobals());

  it("saves the report, then adds its four-week sprint to the roadmap once", async () => {
    const user = userEvent.setup();
    render(
      <ProfileProvider>
        <GapPage />
      </ProfileProvider>
    );

    await user.click(screen.getByRole("button", { name: "Try a sample SDE internship" }));
    await user.click(screen.getByRole("button", { name: "Compile my gap" }));
    expect(await screen.findByText("Your 4-week sprint")).toBeInTheDocument();
    expect(saved().gapReports[0].targetRole).toBe("Backend Intern");

    await user.click(screen.getByRole("button", { name: "Add sprint to my roadmap" }));
    expect(screen.getByRole("button", { name: "Added to roadmap" })).toBeDisabled();
    const milestones = saved().roadmap.milestones as { id: string }[];
    expect(milestones.filter((m) => m.id.startsWith("m-sprint-w"))).toHaveLength(4);
    expect(saved().activityLog[0].action).toBe("Sprint added to roadmap");
  });
});
