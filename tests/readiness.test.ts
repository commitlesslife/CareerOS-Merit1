import { describe, expect, it } from "vitest";
import { careerReadiness } from "@/lib/features/base-camp/readiness";
import { DEMO_PERSONAS, EMPTY_PROFILE } from "@/lib/demo";
import type { StudentProfile } from "@/lib/types";

const withProfile = (overrides: Partial<StudentProfile>): StudentProfile => ({
  ...EMPTY_PROFILE,
  ...overrides,
});

describe("careerReadiness", () => {
  it("weights its parts to exactly 100", () => {
    const { parts } = careerReadiness(EMPTY_PROFILE);
    expect(parts.reduce((sum, p) => sum + p.weight, 0)).toBe(100);
  });

  it("starts a new student at zero, with a reason on every part", () => {
    const { score, parts } = careerReadiness(EMPTY_PROFILE);
    expect(score).toBe(0);
    expect(parts.every((p) => p.detail.length > 0)).toBe(true);
  });

  it("adds each part in proportion to its weight", () => {
    const profile = withProfile({
      chosenPath: "Data Scientist",
      skills: [
        { name: "Python", level: 70, verified: true },
        { name: "SQL", level: 40, verified: false },
      ],
    });
    const { score, parts } = careerReadiness(profile);
    expect(parts.find((p) => p.id === "direction")?.detail).toBe("Heading for Data Scientist");
    expect(parts.find((p) => p.id === "skills")?.detail).toBe("1 of 2 proven");
    // Direction 15 × 1 + skills 25 × 0.5 = 27.5, rounded.
    expect(score).toBe(28);
  });

  it("scores a demo student between the extremes", () => {
    const { score } = careerReadiness(DEMO_PERSONAS.arjun);
    expect(score).toBeGreaterThan(0);
    expect(score).toBeLessThan(100);
  });
});
