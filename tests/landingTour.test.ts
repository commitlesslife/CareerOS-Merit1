import { describe, expect, it } from "vitest";
import { nextTabIndex, SCREENS } from "@/components/landing/showcase/screens";
import {
  curveLength,
  distancesAlong,
  moveStep,
  TOUR_STOPS,
  tourPath,
} from "@/components/landing/tour/tourStops";
import { CAREER_AREAS } from "@/lib/career-areas";

describe("night-sky tour stops", () => {
  it("has one stop per area of the brief, linking to that area's first screen", () => {
    expect(TOUR_STOPS.map((s) => s.title)).toEqual(CAREER_AREAS.map((a) => a.title));
    TOUR_STOPS.forEach((stop, i) => {
      expect(stop.href).toBe(CAREER_AREAS[i]?.links[0]?.href);
      expect(stop.href).toMatch(/^\/[a-z-]+$/);
    });
  });

  it("draws nothing without points and a soft S-curve between neighbours", () => {
    expect(tourPath([])).toBe("");
    expect(tourPath([{ x: 10, y: 0 }])).toBe("M10 0");
    expect(
      tourPath([
        { x: 10, y: 0 },
        { x: 50, y: 100 },
      ])
    ).toBe("M10 0 C10 50 50 50 50 100");
  });

  it("measures a straight drop exactly and a sideways curve as longer than its chord", () => {
    expect(curveLength({ x: 0, y: 0 }, { x: 0, y: 120 })).toBeCloseTo(120, 5);
    const curved = curveLength({ x: 0, y: 0 }, { x: 40, y: 100 });
    expect(curved).toBeGreaterThan(Math.hypot(40, 100));
    expect(curved).toBeLessThan(140);
  });

  it("gives the cumulative distance at which the star reaches each stop", () => {
    const distances = distancesAlong([
      { x: 0, y: 0 },
      { x: 0, y: 100 },
      { x: 0, y: 250 },
    ]);
    expect(distances).toEqual([0, 100, 250]);
  });

  it("keeps steps inside the tour", () => {
    expect(moveStep(0, -1, 8)).toBe(0);
    expect(moveStep(3, 1, 8)).toBe(4);
    expect(moveStep(7, 1, 8)).toBe(7);
    expect(moveStep(2, 5, 8)).toBe(7);
  });
});

describe("product showcase tabs", () => {
  it("moves with arrow keys, wrapping at both ends, and jumps with Home and End", () => {
    const count = SCREENS.length;
    expect(nextTabIndex("ArrowRight", 0, count)).toBe(1);
    expect(nextTabIndex("ArrowRight", count - 1, count)).toBe(0);
    expect(nextTabIndex("ArrowLeft", 0, count)).toBe(count - 1);
    expect(nextTabIndex("Home", 2, count)).toBe(0);
    expect(nextTabIndex("End", 0, count)).toBe(count - 1);
    expect(nextTabIndex("Enter", 1, count)).toBeNull();
  });

  it("describes every screen for screen readers and links it to a real page", () => {
    for (const screen of SCREENS) {
      expect(screen.alt.length).toBeGreaterThan(30);
      expect(screen.src).toMatch(/^\/landing\/[a-z-]+\.webp$/);
    }
  });
});
