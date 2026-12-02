import { describe, expect, it } from "vitest";
import { OnboardingSchema, type OnboardingInput } from "@/lib/features/onboarding";

function validInput(overrides: Partial<OnboardingInput> = {}): OnboardingInput {
  return {
    name: "Arjun Kumar",
    age: 17,
    educationLevel: "intermediate",
    branch: "MPC",
    college: "",
    city: "Hyderabad",
    state: "Telangana",
    language: "en",
    interests: ["Coding"],
    strengths: [],
    favouriteSubjects: [],
    goals: "",
    githubUsername: "",
    ...overrides,
  };
}

const isValid = (overrides: Partial<OnboardingInput>) =>
  OnboardingSchema.safeParse(validInput(overrides)).success;

describe("OnboardingSchema", () => {
  it("accepts a complete valid form", () => {
    expect(isValid({})).toBe(true);
  });

  it("rejects an empty or whitespace-only name", () => {
    expect(isValid({ name: "" })).toBe(false);
    expect(isValid({ name: "   " })).toBe(false);
  });

  it("requires at least one interest", () => {
    expect(isValid({ interests: [] })).toBe(false);
  });

  it("rejects an age below 10", () => {
    expect(isValid({ age: 5 })).toBe(false);
  });

  it.each(["", "arjun-kumar-dev", "a"])("accepts the GitHub username %j", (githubUsername) => {
    expect(isValid({ githubUsername })).toBe(true);
  });

  it.each([
    ["starts with a hyphen", "-bad"],
    ["contains a space", "a b"],
    ["is 40 characters long", "a".repeat(40)],
    ["ends with a hyphen", "bad-"],
  ])("rejects a GitHub username that %s", (_reason, githubUsername) => {
    expect(isValid({ githubUsername })).toBe(false);
  });
});
