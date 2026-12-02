import { z } from "zod";
import { LanguageSchema, ParallelFutureSchema } from "@/lib/schemas";

const Text = (max: number) => z.string().min(1).max(max);

/** AI output: a one-page brief that explains a career path to parents. */
export const ParentBriefSchema = z.object({
  headline: Text(160),
  summary: Text(700),
  costAndReturn: Text(600),
  jobSecurity: Text(600),
  fearsAnswered: z
    .array(z.object({ fear: Text(200), answer: Text(500) }))
    .min(2)
    .max(4),
  howParentsCanHelp: z.array(Text(200)).min(2).max(4),
  honestRisks: Text(500),
});

/** Request body for POST /api/parent-brief. */
export const ParentBriefRequestSchema = z.object({
  studentName: z.string().trim().max(80),
  language: LanguageSchema,
  future: ParallelFutureSchema.pick({
    title: true,
    streamOrDegree: true,
    keyExams: true,
    estimatedCostInr: true,
    yearsToEarning: true,
    salaryRangeInr: true,
    riskLevel: true,
    dayInLifeAt25: true,
  }),
  concern: z.string().trim().max(300).default(""),
});

export type ParentBrief = z.infer<typeof ParentBriefSchema>;
export type ParentBriefRequest = z.infer<typeof ParentBriefRequestSchema>;
export type ParentBriefResponse = { ok: true; brief: ParentBrief };

/** Flattens a brief into plain text for read-aloud. */
export function parentBriefToSpeech(brief: ParentBrief): string {
  return [
    brief.headline,
    brief.summary,
    brief.costAndReturn,
    brief.jobSecurity,
    ...brief.fearsAnswered.flatMap((f) => [f.fear, f.answer]),
    ...brief.howParentsCanHelp,
    brief.honestRisks,
  ].join(". ");
}
