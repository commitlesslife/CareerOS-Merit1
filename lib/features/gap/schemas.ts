import { z } from "zod";
import { ProfileBriefSchema } from "@/lib/features/profile-brief";
import { SkillNodeSchema } from "@/lib/schemas";

export const SPRINT_WEEKS = 4;
export const MIN_JD_CHARS = 80;

const Line = (max: number) => z.string().min(1).max(max);

/** AI output: gap between the student and a specific job description. */
export const GapAnalysisSchema = z.object({
  targetRole: Line(120),
  company: z.string().max(80),
  hireabilityScore: z.number().int().min(0).max(100),
  verdict: Line(500),
  matchedSkills: z.array(z.object({ skill: Line(60), note: Line(200) })).max(10),
  missingSkills: z
    .array(
      z.object({
        skill: Line(60),
        priority: z.enum(["high", "medium", "low"]),
        why: Line(200),
      })
    )
    .max(8),
  sprintWeeks: z
    .array(
      z.object({
        week: z.number().int().min(1).max(SPRINT_WEEKS),
        focus: Line(120),
        tasks: z.array(Line(200)).min(2).max(4),
        deliverable: Line(240),
      })
    )
    .min(SPRINT_WEEKS)
    .max(SPRINT_WEEKS),
  resumeBullets: z.array(Line(220)).min(2).max(4),
  projectIdea: z.object({
    title: Line(100),
    description: Line(500),
    stack: z.array(Line(40)).max(6),
  }),
});

/** Request body for POST /api/gap. */
export const GapRequestSchema = z.object({
  student: ProfileBriefSchema,
  skills: z.array(SkillNodeSchema.pick({ name: true, level: true, verified: true })).max(50),
  jobDescription: z
    .string()
    .trim()
    .min(MIN_JD_CHARS, `Paste the full job description (at least ${MIN_JD_CHARS} characters)`)
    .max(8000),
});

export type GapAnalysis = z.infer<typeof GapAnalysisSchema>;
export type GapRequest = z.infer<typeof GapRequestSchema>;

/** Matched skill annotated with whether the student has verified it. */
export type MatchedSkill = GapAnalysis["matchedSkills"][number] & { verified: boolean };
export type GapResponse = {
  ok: true;
  analysis: Omit<GapAnalysis, "matchedSkills"> & { matchedSkills: MatchedSkill[] };
};
