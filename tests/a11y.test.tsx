// @vitest-environment jsdom
import React from "react";
import axe from "axe-core";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AppShell } from "@/components/AppShell";
import { AskCareerOS } from "@/components/ask/AskCareerOS";
import { BaseCamp } from "@/components/base-camp/BaseCamp";
import { CareerAreasGrid } from "@/components/career-areas/CareerAreasGrid";
import { LearningResourcesCard } from "@/components/learning/LearningResourcesCard";
import { InterestQuiz } from "@/components/onboard/InterestQuiz";
import { OnboardingForm } from "@/components/onboard/OnboardingForm";
import { RoleGrid } from "@/components/test-drive/RoleGrid";
import { DEMO_PERSONAS, EMPTY_PROFILE } from "@/lib/demo";
import { TEST_DRIVE_ROLES } from "@/lib/features/test-drive/roles";
import { ProfileProvider, STORAGE_KEY } from "@/lib/store";
import AgentPage from "@/app/agent/page";
import FuturesPage from "@/app/futures/page";
import GapPage from "@/app/gap/page";
import InterviewPage from "@/app/interview/page";
import ProofPage from "@/app/proof/page";
import ResumePage from "@/app/resume/page";
import RoadmapPage from "@/app/roadmap/page";
import TestDrivePage from "@/app/test-drive/page";

const pathname = vi.hoisted(() => ({ current: "/base-camp" }));
vi.mock("next/navigation", () => ({
  usePathname: () => pathname.current,
  useRouter: () => ({ push: vi.fn() }),
}));

/**
 * axe-core checks the rendered DOM against WCAG rules. Colour contrast needs real layout,
 * which jsdom does not have, so it is measured from the colour tokens in contrast.test.ts. "region" is off
 * because single components are tested outside the page landmarks they live in.
 */
async function axeViolations(container: Element): Promise<string[]> {
  const result = await axe.run(container, {
    rules: { "color-contrast": { enabled: false }, region: { enabled: false } },
  });
  return result.violations.map(
    (v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`
  );
}

function withProfile(profile: object, ui: React.ReactElement) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  return render(<ProfileProvider>{ui}</ProfileProvider>);
}

describe("accessibility (axe-core, WCAG 2 A and AA rules)", () => {
  beforeEach(() => {
    window.localStorage.clear();
    pathname.current = "/base-camp";
  });

  it("app shell with Base Camp and a demo banner", async () => {
    const { container } = withProfile(
      DEMO_PERSONAS.arjun,
      <AppShell title="Base Camp">
        <BaseCamp />
      </AppShell>
    );
    expect(screen.getByRole("status")).toHaveTextContent("sample student");
    expect(await axeViolations(container)).toEqual([]);
  });

  it("focused onboarding flow", async () => {
    pathname.current = "/onboard";
    const initial = {
      name: "",
      age: Number.NaN,
      educationLevel: "class10" as const,
      branch: "",
      college: "",
      city: "",
      state: "",
      language: "en" as const,
      interests: [],
      strengths: [],
      favouriteSubjects: [],
      goals: "",
      githubUsername: "",
    };
    const { container } = withProfile(
      EMPTY_PROFILE,
      <AppShell title="Your profile">
        <OnboardingForm initial={initial} onSubmit={vi.fn()} />
      </AppShell>
    );
    expect(await axeViolations(container)).toEqual([]);
  });

  it("interest quiz, opened and answered", async () => {
    const user = userEvent.setup();
    const { container } = render(<InterestQuiz onApply={vi.fn()} />);
    await user.click(screen.getByText(/Take the 1-minute interest quiz/));
    await user.click(screen.getByLabelText("I keep asking why something happens."));
    expect(await axeViolations(container)).toEqual([]);
  });

  it("career areas, course picks and the test-drive grid", async () => {
    const { container } = withProfile(
      DEMO_PERSONAS.arjun,
      <>
        <CareerAreasGrid headingId="areas" title="Your Career OS" />
        <LearningResourcesCard />
        <RoleGrid
          roles={TEST_DRIVE_ROLES}
          recommendations={[]}
          completedRoleIds={new Set()}
          disabled={false}
          onStart={vi.fn()}
        />
      </>
    );
    expect(await axeViolations(container)).toEqual([]);
  });

  it.each([
    ["/test-drive", TestDrivePage],
    ["/futures", FuturesPage],
    ["/roadmap", RoadmapPage],
    ["/proof", ProofPage],
    ["/gap", GapPage],
    ["/resume", ResumePage],
    ["/interview", InterviewPage],
    ["/agent", AgentPage],
  ])("chapter page %s with a demo student", async (path, Page) => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(JSON.stringify({ ok: false, error: "offline" })))
    );
    pathname.current = path;
    const { container } = withProfile(DEMO_PERSONAS.arjun, <Page />);
    expect(await axeViolations(container)).toEqual([]);
    vi.unstubAllGlobals();
  });

  it("Ask CareerOS panel when open", async () => {
    const user = userEvent.setup();
    const { container } = withProfile(DEMO_PERSONAS.priya, <AskCareerOS />);
    await user.click(screen.getByRole("button", { name: "Ask CareerOS" }));
    expect(await axeViolations(container)).toEqual([]);
  });
});
