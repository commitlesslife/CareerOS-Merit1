// @vitest-environment jsdom
import { existsSync } from "node:fs";
import path from "node:path";
import axe from "axe-core";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AdviceStory } from "@/components/landing/AdviceStory";
import { LandingAgents } from "@/components/landing/LandingAgents";
import { LandingFaq } from "@/components/landing/LandingFaq";
import { LandingStats } from "@/components/landing/LandingStats";
import { ProductPeek } from "@/components/landing/showcase/ProductPeek";
import { ADVANCE_MS, SCREENS } from "@/components/landing/showcase/screens";
import { TelegramTeaser } from "@/components/landing/showcase/TelegramTeaser";
import { TourProvider } from "@/components/landing/tour/TourProvider";
import { NorthStarTrigger, TourButton } from "@/components/landing/tour/TourTriggers";
import { TOUR_STEP_MS } from "@/components/landing/tour/tourStops";
import { ProfileProvider } from "@/lib/store";

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
  useRouter: () => ({ push: vi.fn() }),
}));

/** axe without colour contrast (no layout in jsdom; the browser suite checks it). */
async function axeViolations(container: Element): Promise<string[]> {
  const result = await axe.run(container, {
    rules: { "color-contrast": { enabled: false }, region: { enabled: false } },
  });
  return result.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`);
}

function renderTour() {
  return render(
    <ProfileProvider>
      <TourProvider>
        <NorthStarTrigger />
        <TourButton />
      </TourProvider>
    </ProfileProvider>
  );
}

afterEach(() => {
  vi.useRealTimers();
});

describe("night-sky tour", () => {
  it("opens from the North Star at the first area and steps through the eight", () => {
    renderTour();
    fireEvent.click(screen.getByRole("button", { name: /Tap the star/ }));

    const tour = screen.getByRole("dialog", { name: /Eight areas/ });
    expect(within(tour).getByText(/Area 1 of 8/)).toBeInTheDocument();
    expect(within(tour).getByRole("button", { name: "Previous area" })).toBeDisabled();

    fireEvent.click(within(tour).getByRole("button", { name: "Next area" }));
    expect(within(tour).getByText(/Area 2 of 8/)).toBeInTheDocument();
    fireEvent.keyDown(tour, { key: "ArrowRight" });
    expect(within(tour).getByText(/Area 3 of 8/)).toBeInTheDocument();
    expect(within(tour).getAllByRole("listitem")[2]).toHaveAttribute("aria-current", "step");
  });

  it("travels on by itself until paused, and offers the ways to start at the end", () => {
    vi.useFakeTimers();
    renderTour();
    fireEvent.click(screen.getByRole("button", { name: "Take the night-sky tour" }));
    const tour = screen.getByRole("dialog");

    act(() => vi.advanceTimersByTime(TOUR_STEP_MS));
    expect(within(tour).getByText(/Area 2 of 8/)).toBeInTheDocument();

    fireEvent.click(within(tour).getByRole("button", { name: "Pause the tour" }));
    act(() => vi.advanceTimersByTime(TOUR_STEP_MS * 3));
    expect(within(tour).getByText(/Area 2 of 8/)).toBeInTheDocument();

    fireEvent.click(within(tour).getByRole("button", { name: "Play the tour" }));
    for (let i = 0; i < 8; i++) act(() => vi.advanceTimersByTime(TOUR_STEP_MS));
    expect(within(tour).getByText(/Area 8 of 8/)).toBeInTheDocument();
    expect(within(tour).getByRole("link", { name: /Start my journey/ })).toHaveAttribute(
      "href",
      "/onboard"
    );
  });

  it("closes from its close button", () => {
    renderTour();
    fireEvent.click(screen.getByRole("button", { name: /Tap the star/ }));
    fireEvent.click(screen.getByRole("button", { name: "Close the tour" }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("has no accessibility violations while open", async () => {
    const { container } = renderTour();
    fireEvent.click(screen.getByRole("button", { name: /Tap the star/ }));
    expect(await axeViolations(container)).toEqual([]);
  });
});

describe("product showcase", () => {
  it("moves on by itself, then stays where the visitor chose", () => {
    vi.useFakeTimers();
    render(<ProductPeek />);
    const tabs = screen.getAllByRole("tab");
    expect(tabs[0]).toHaveAttribute("aria-selected", "true");

    act(() => vi.advanceTimersByTime(ADVANCE_MS));
    expect(tabs[1]).toHaveAttribute("aria-selected", "true");

    fireEvent.click(tabs[3] as HTMLElement);
    act(() => vi.advanceTimersByTime(ADVANCE_MS * 2));
    expect(tabs[3]).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("img", { name: SCREENS[3]?.alt })).toBeInTheDocument();
  });

  it("follows arrow keys like a tab list", () => {
    render(<ProductPeek />);
    const tabs = screen.getAllByRole("tab");
    fireEvent.keyDown(tabs[0] as HTMLElement, { key: "ArrowLeft" });
    expect(tabs[SCREENS.length - 1]).toHaveAttribute("aria-selected", "true");
    expect(tabs[SCREENS.length - 1]).toHaveFocus();
  });

  it("ships an image for every screen", () => {
    for (const s of SCREENS) {
      expect(existsSync(path.join(process.cwd(), "public", s.src))).toBe(true);
    }
  });
});

describe("landing sections", () => {
  it("give screen readers the plain numbers behind the counters", () => {
    render(<LandingStats />);
    expect(screen.getByText("8", { selector: ".sr-only" })).toBeInTheDocument();
    expect(screen.getByText("₹0")).toBeInTheDocument();
  });

  it("have no accessibility violations", async () => {
    const { container } = render(
      <ProfileProvider>
        <LandingStats />
        <AdviceStory />
        <ProductPeek />
        <TelegramTeaser />
        <LandingAgents />
        <LandingFaq />
      </ProfileProvider>
    );
    expect(await axeViolations(container)).toEqual([]);
  });

  it("answer FAQs in native disclosure widgets", () => {
    const { container } = render(<LandingFaq />);
    expect(container.querySelectorAll("details summary").length).toBeGreaterThanOrEqual(5);
    expect(screen.getByText(/Who makes the decisions/)).toBeInTheDocument();
  });
});
