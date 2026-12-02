import { describe, expect, it } from "vitest";
import {
  LOOP_END,
  STOPS,
  TIMELINE,
  buildTimeline,
  constellationPath,
  haloKeyTimes,
  segmentKeyTimes,
  segmentLengths,
} from "@/components/landing/night-sky/constellation";
import {
  STAR_LAYERS,
  backgroundStars,
  seeded,
  sparkle,
} from "@/components/landing/night-sky/stars";

describe("night sky constellation", () => {
  it("rounds segment lengths to two decimals so server and client agree", () => {
    const lengths = segmentLengths([
      { x: 0, y: 0, label: "a", n: "1" },
      { x: 1, y: 1, label: "b", n: "2" },
    ]);
    expect(lengths).toEqual([1.41]);
  });

  it("builds a timeline with one arrival and departure per stop", () => {
    expect(TIMELINE.segLengths).toHaveLength(STOPS.length - 1);
    expect(TIMELINE.arrivals).toHaveLength(STOPS.length);
    expect(TIMELINE.departures).toHaveLength(STOPS.length);
    expect(TIMELINE.arrivals[0]).toBe(0);
    for (let i = 1; i < STOPS.length; i++) {
      expect(TIMELINE.arrivals[i]).toBeGreaterThan(TIMELINE.departures[i - 1]);
    }
  });

  it("ends the comet's motion at the North Star at the end of the loop", () => {
    const points = TIMELINE.keyPoints.split(";").map(Number);
    const times = TIMELINE.keyTimes.split(";").map(Number);
    expect(points).toHaveLength(times.length);
    expect(points.at(-1)).toBe(1);
    expect(times.at(-1)).toBe(1);
  });

  it("is deterministic", () => {
    expect(buildTimeline(STOPS)).toEqual(TIMELINE);
  });

  it("draws the path through every stop in order", () => {
    expect(constellationPath(STOPS.slice(0, 2))).toBe("M72 380 L168 292");
  });

  it("clamps halo key times inside the loop", () => {
    expect(haloKeyTimes(0)).toBe(`0;0;0.0001;0.06;${LOOP_END};1`);
    expect(haloKeyTimes(0.95)).toBe(`0;0.945;0.9501;${LOOP_END - 0.001};${LOOP_END};1`);
    expect(segmentKeyTimes(0.1, 0.2)).toBe(`0;0.1;0.2;${LOOP_END};1`);
  });
});

describe("night sky background stars", () => {
  it("produces the same sequence for the same seed", () => {
    const a = seeded(7);
    const b = seeded(7);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
  });

  it("keeps every star inside the sky", () => {
    for (const s of backgroundStars(42, 95)) {
      expect(s.x).toBeGreaterThanOrEqual(0);
      expect(s.x).toBeLessThanOrEqual(520);
      expect(s.y).toBeGreaterThanOrEqual(0);
      expect(s.y).toBeLessThanOrEqual(460);
      expect(s.r).toBeGreaterThanOrEqual(0.6);
      expect(s.r).toBeLessThanOrEqual(2);
    }
  });

  it("splits all 95 stars across three twinkle layers", () => {
    expect(STAR_LAYERS).toHaveLength(3);
    expect(STAR_LAYERS.reduce((n, layer) => n + layer.stars.length, 0)).toBe(95);
  });

  it("builds a closed four-point sparkle", () => {
    const d = sparkle(10);
    expect(d.startsWith("M0 -10 ")).toBe(true);
    expect(d.endsWith("Z")).toBe(true);
  });
});
