import { describe, expect, it } from "vitest";
import { DEMO_PERSONAS } from "@/lib/demo";
import {
  formatProfileBrief,
  toProfileBrief,
  type ProfileBrief,
} from "@/lib/features/profile-brief";
import type { StudentProfile, TestDriveResult } from "@/lib/types";

const priya = DEMO_PERSONAS.priya;

function driveResult(overrides: Partial<TestDriveResult> = {}): TestDriveResult {
  return {
    id: "td-1",
    role: "Emergency Room Doctor",
    scenarioTitle: "Night shift",
    completedAt: "2026-12-01",
    instinctScore: 82,
    summary: "Calm under pressure.",
    strengthsObserved: [],
    ...overrides,
  };
}

function withProfile(overrides: Partial<StudentProfile>): StudentProfile {
  return { ...priya, ...overrides };
}

describe("toProfileBrief", () => {
  it("copies the identity and education fields from the profile", () => {
    const brief = toProfileBrief(priya);

    expect(brief).toMatchObject({
      name: priya.name,
      age: priya.age,
      educationLevel: priya.educationLevel,
      city: priya.city,
      language: priya.language,
      goals: priya.goals,
    });
  });

  it("limits interests, strengths and subjects to 15 entries", () => {
    const many = Array.from({ length: 30 }, (_, i) => `item-${i}`);
    const brief = toProfileBrief(
      withProfile({ interests: many, strengths: many, favouriteSubjects: many })
    );

    expect(brief.interests).toHaveLength(15);
    expect(brief.strengths).toHaveLength(15);
    expect(brief.favouriteSubjects).toHaveLength(15);
  });

  it("builds Test Drive highlights from the first five results", () => {
    const results = Array.from({ length: 7 }, (_, i) =>
      driveResult({ id: `td-${i}`, role: `Role ${i}` })
    );
    const brief = toProfileBrief(withProfile({ testDriveResults: results }));

    expect(brief.testDriveHighlights).toHaveLength(5);
    expect(brief.testDriveHighlights[0]).toContain("Role 0: instinct score 82/100");
  });

  it("truncates each highlight to 300 characters", () => {
    const brief = toProfileBrief(
      withProfile({ testDriveResults: [driveResult({ summary: "x".repeat(1000) })] })
    );

    expect(brief.testDriveHighlights[0]).toHaveLength(300);
  });

  it("has no highlights when the student has not done a Test Drive", () => {
    expect(toProfileBrief(priya).testDriveHighlights).toEqual([]);
  });
});

describe("formatProfileBrief", () => {
  it("wraps the profile in student_profile delimiters", () => {
    const text = formatProfileBrief(toProfileBrief(priya));

    expect(text.startsWith("<<<student_profile>>>")).toBe(true);
    expect(text.endsWith("<<<end>>>")).toBe(true);
    expect(text).toContain(`Name: ${priya.name}`);
    expect(text).toContain("Location: Hyderabad, Telangana");
  });

  it("says 'not shared yet' for empty lists and goals", () => {
    const brief: ProfileBrief = {
      ...toProfileBrief(priya),
      interests: [],
      strengths: [],
      favouriteSubjects: [],
      goals: "",
    };
    const text = formatProfileBrief(brief);

    expect(text).toContain("Interests: not shared yet");
    expect(text).toContain("Strengths: not shared yet");
    expect(text).toContain("Favourite subjects: not shared yet");
    expect(text).toContain("Goals / worries: not shared yet");
  });

  it("includes the Test Drive line only when highlights exist", () => {
    const without = formatProfileBrief(toProfileBrief(priya));
    const withHighlights = formatProfileBrief(
      toProfileBrief(withProfile({ testDriveResults: [driveResult()] }))
    );

    expect(without).not.toContain("Career Test Drive results");
    expect(withHighlights).toContain("Career Test Drive results: Emergency Room Doctor");
  });
});
