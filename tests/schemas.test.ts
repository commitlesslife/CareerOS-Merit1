import { describe, expect, it } from "vitest";
import { DEMO_PERSONAS, EMPTY_PROFILE } from "@/lib/demo";
import { StudentProfileSchema } from "@/lib/schemas";

describe("StudentProfileSchema", () => {
  it("accepts both seeded demo personas and EMPTY_PROFILE", () => {
    expect(StudentProfileSchema.safeParse(DEMO_PERSONAS.priya).success).toBe(true);
    expect(StudentProfileSchema.safeParse(DEMO_PERSONAS.arjun).success).toBe(true);
    expect(StudentProfileSchema.safeParse(EMPTY_PROFILE).success).toBe(true);
  });

  it("rejects oversized strings and arrays", () => {
    const oversizedName = {
      ...DEMO_PERSONAS.priya,
      name: "A".repeat(81),
    };
    expect(StudentProfileSchema.safeParse(oversizedName).success).toBe(false);

    const oversizedInterests = {
      ...DEMO_PERSONAS.priya,
      interests: Array.from({ length: 51 }, (_, i) => `interest-${i}`),
    };
    expect(StudentProfileSchema.safeParse(oversizedInterests).success).toBe(false);
  });

  it("rejects invalid age, educationLevel, and language", () => {
    expect(StudentProfileSchema.safeParse({ ...DEMO_PERSONAS.priya, age: 3 }).success).toBe(false);
    expect(
      StudentProfileSchema.safeParse({ ...DEMO_PERSONAS.priya, educationLevel: "phd" }).success
    ).toBe(false);
    expect(StudentProfileSchema.safeParse({ ...DEMO_PERSONAS.priya, language: "fr" }).success).toBe(
      false
    );
  });
});
