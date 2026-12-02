import { describe, expect, it } from "vitest";
import {
  composeBranch,
  EMPTY_STAGE_DETAILS,
  GOAL_OPTIONS,
  goalLines,
  needsEngineeringBranch,
  parseBranch,
  toggleGoal,
} from "@/lib/features/onboarding-catalog";
import type { OnboardingInput } from "@/lib/features/onboarding";
import { firstInvalidStep, ONBOARDING_STEPS, stepErrors } from "@/lib/features/onboarding-steps";

const d = (over: Partial<typeof EMPTY_STAGE_DETAILS>) => ({ ...EMPTY_STAGE_DETAILS, ...over });

describe("composeBranch", () => {
  it("writes one readable line per stage", () => {
    expect(composeBranch("class10", d({ board: "CBSE" }))).toBe("CBSE (Class 10 completed)");
    expect(composeBranch("intermediate", d({ stream: "MPC", year: "1st Year" }))).toBe(
      "Intermediate MPC (1st Year)"
    );
    expect(
      composeBranch("undergrad", d({ degree: "B.Tech", specialisation: "CSE", year: "3rd Year" }))
    ).toBe("B.Tech CSE (3rd Year)");
    expect(composeBranch("graduate", d({ degree: "MBA", specialisation: "Finance" }))).toBe(
      "MBA Finance"
    );
  });

  it("stays empty until the key answer is chosen", () => {
    expect(composeBranch("class10", EMPTY_STAGE_DETAILS)).toBe("");
    expect(composeBranch("intermediate", d({ year: "1st Year" }))).toBe("");
    expect(composeBranch("undergrad", d({ year: "2nd Year" }))).toBe("");
  });
});

describe("parseBranch", () => {
  it("round-trips what composeBranch wrote", () => {
    const college = d({ degree: "B.Tech", specialisation: "CSE", year: "3rd Year" });
    expect(parseBranch("undergrad", composeBranch("undergrad", college))).toEqual(college);
    const inter = d({ stream: "BiPC", year: "2nd Year" });
    expect(parseBranch("intermediate", composeBranch("intermediate", inter))).toEqual(inter);
    expect(parseBranch("class10", "ICSE (Class 10 completed)").board).toBe("ICSE");
  });

  it("ignores free text it does not recognise for school boards", () => {
    expect(parseBranch("class10", "Some local board").board).toBe("");
  });
});

describe("goal helpers", () => {
  it("toggles one suggested goal line on and off", () => {
    const once = toggleGoal("My own goal", "Find scholarships");
    expect(goalLines(once)).toEqual(["My own goal", "Find scholarships"]);
    expect(toggleGoal(once, "Find scholarships")).toBe("My own goal");
  });

  it("offers goals for every stage", () => {
    for (const goals of Object.values(GOAL_OPTIONS)) expect(goals.length).toBeGreaterThan(0);
  });

  it("asks engineering degrees for a branch", () => {
    expect(needsEngineeringBranch("B.Tech")).toBe(true);
    expect(needsEngineeringBranch("B.Com")).toBe(false);
  });
});

describe("onboarding steps", () => {
  const valid: OnboardingInput = {
    name: "Ravi",
    age: 16,
    educationLevel: "class10",
    branch: "",
    college: "",
    city: "",
    state: "",
    language: "en",
    interests: ["Biology"],
    strengths: [],
    favouriteSubjects: [],
    goals: "",
    githubUsername: "",
  };

  it("has four steps that together cover every field once", () => {
    const fields = ONBOARDING_STEPS.flatMap((s) => s.fields);
    expect(ONBOARDING_STEPS).toHaveLength(4);
    expect(new Set(fields).size).toBe(fields.length);
    expect(new Set(fields)).toEqual(new Set(Object.keys(valid)));
  });

  it("only reports errors that belong to the step on screen", () => {
    const missing = { ...valid, name: "", interests: [] };
    expect(Object.keys(stepErrors(missing, 0))).toEqual(["name"]);
    expect(stepErrors(missing, 1)).toEqual({});
    expect(Object.keys(stepErrors(missing, 2))).toEqual(["interests"]);
  });

  it("finds the first step with a problem", () => {
    expect(firstInvalidStep(valid)).toBe(-1);
    expect(firstInvalidStep({ ...valid, interests: [] })).toBe(2);
  });
});
