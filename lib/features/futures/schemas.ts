import { z } from "zod";
import { ProfileBriefSchema } from "@/lib/features/profile-brief";

export const MIN_PATHS = 2;
export const MAX_PATHS = 3;

const Short = z.string().min(1).max(200);

/** AI output: one simulated future for a career path. */
export const FutureProjectionSchema = z.object({
  title: z.string().min(1).max(120),
  streamOrDegree: Short,
  keyExams: z.array(z.string().min(1).max(80)).max(5),
  estimatedCostInr: Short,
  yearsToEarning: z.number().int().min(0).max(15),
  salaryRangeInr: Short,
  riskLevel: z.enum(["low", "medium", "high"]),
  fitScore: z.number().int().min(0).max(100),
  fitReason: z.string().min(1).max(400),
  dayInLifeAt25: z.string().min(1).max(600),
  timeline: z
    .array(z.object({ age: z.number().int().min(14).max(30), title: z.string().min(1).max(140) }))
    .min(3)
    .max(6),
  pros: z.array(z.string().min(1).max(160)).min(2).max(3),
  cons: z.array(z.string().min(1).max(160)).min(2).max(3),
  transferableSkills: z.array(z.string().min(1).max(60)).max(6),
});

/** AI output: the full side-by-side comparison. */
export const FuturesComparisonSchema = z.object({
  futures: z.array(FutureProjectionSchema).min(MIN_PATHS).max(MAX_PATHS),
  verdict: z.string().min(1).max(700),
  sharedSkills: z.array(z.string().min(1).max(60)).max(8),
  switchNote: z.string().min(1).max(500),
});

/** Request body for POST /api/futures. */
export const FuturesRequestSchema = z.object({
  student: ProfileBriefSchema,
  paths: z
    .array(z.string().trim().min(2).max(120))
    .min(MIN_PATHS)
    .max(MAX_PATHS)
    .refine((paths) => new Set(paths.map((p) => p.toLowerCase())).size === paths.length, {
      message: "Choose different paths to compare",
    }),
});

export type FutureProjection = z.infer<typeof FutureProjectionSchema>;
export type FuturesComparison = z.infer<typeof FuturesComparisonSchema>;
export type FuturesRequest = z.infer<typeof FuturesRequestSchema>;
export type FuturesResponse = { ok: true; comparison: FuturesComparison };
