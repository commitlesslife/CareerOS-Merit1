import { describe, expect, it } from "vitest";
import { DEMO_PERSONAS, EMPTY_PROFILE } from "@/lib/demo";
import { sessionScore } from "@/lib/features/interview/records";
import { ApplicationSchema } from "@/lib/features/tracker/records";
import { CHAPTER_ICONS } from "@/components/shell/chapterIcons";
import { CHAPTERS, journeyPercent } from "@/lib/journey";
import { StudentProfileSchema } from "@/lib/schemas";

describe("profile records added after launch", () => {
  it("still loads a profile saved before applications and interviews existed", () => {
    const legacy: Record<string, unknown> = { ...EMPTY_PROFILE };
    delete legacy.applications;
    delete legacy.interviewSessions;
    const parsed = StudentProfileSchema.parse(legacy);
    expect(parsed.applications).toEqual([]);
    expect(parsed.interviewSessions).toEqual([]);
    expect(parsed.identityKit).toBeUndefined();
  });

  it("keeps both demo personas valid against the schema", () => {
    for (const persona of Object.values(DEMO_PERSONAS)) {
      expect(StudentProfileSchema.safeParse(persona).success).toBe(true);
    }
  });

  it("rejects application links that are not public https", () => {
    const base = DEMO_PERSONAS.arjun.applications[0];
    expect(ApplicationSchema.safeParse({ ...base, url: "javascript:alert(1)" }).success).toBe(
      false
    );
    expect(ApplicationSchema.safeParse({ ...base, url: "http://localhost:3000" }).success).toBe(
      false
    );
    expect(ApplicationSchema.safeParse({ ...base, url: "" }).success).toBe(true);
  });

  it("rejects malformed deadlines", () => {
    const base = DEMO_PERSONAS.arjun.applications[0];
    expect(ApplicationSchema.safeParse({ ...base, deadline: "20/12/2026" }).success).toBe(false);
  });
});

describe("sessionScore", () => {
  it("averages answer scores to one decimal", () => {
    const answers = DEMO_PERSONAS.arjun.interviewSessions[0].answers;
    const session = { answers: [answers[0], { ...answers[0], score: 9 }] };
    expect(sessionScore(session)).toBe(7.5);
  });

  it("is zero for an unanswered session", () => {
    expect(sessionScore({ answers: [] })).toBe(0);
  });
});

describe("journey chapters", () => {
  it("includes the resume and interview chapters before Agent HQ", () => {
    const hrefs = CHAPTERS.map((c) => c.href);
    expect(hrefs.slice(-3)).toEqual(["/resume", "/interview", "/agent"]);
  });

  it("gives every chapter an icon in the route rail", () => {
    for (const chapter of CHAPTERS) {
      expect(CHAPTER_ICONS[chapter.href], chapter.href).toBeDefined();
    }
  });

  it("counts a past mock interview towards journey progress", () => {
    const withoutInterview = { ...DEMO_PERSONAS.arjun, interviewSessions: [] };
    expect(journeyPercent(DEMO_PERSONAS.arjun)).toBeGreaterThan(journeyPercent(withoutInterview));
  });

  it("only counts the roadmap once a path is chosen, matching the Roadmap page", () => {
    const roadmap = CHAPTERS.find((c) => c.href === "/roadmap");
    const priya = DEMO_PERSONAS.priya;
    expect(priya.roadmap.milestones.length).toBeGreaterThan(0);
    expect(roadmap?.isComplete(priya)).toBe(false);
    expect(roadmap?.isComplete({ ...priya, chosenPath: "Doctor (MBBS)" })).toBe(true);
  });
});
