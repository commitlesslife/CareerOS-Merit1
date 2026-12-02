import { z } from "zod";
import { ProfileBriefSchema } from "@/lib/features/profile-brief";
import { CHAPTERS } from "@/lib/journey";

/** Time budgets a student can pick for today, in minutes. */
export const TIME_BUDGETS = [15, 30, 60, 120] as const;

const Text = (max: number) => z.string().trim().min(1).max(max);
const CHAPTER_HREFS = CHAPTERS.map((c) => c.href) as [string, ...string[]];

/** One focused task for today, linked to the chapter where it is done. */
export const TodayTaskSchema = z.object({
  title: Text(120),
  minutes: z.number().int().min(5).max(120),
  why: Text(240),
  href: z.enum(CHAPTER_HREFS),
});

/** AI output: a short plan that fits the student's time today. */
export const TodayPlanSchema = z.object({
  focus: Text(160),
  tasks: z.array(TodayTaskSchema).min(1).max(4),
});

/** Request body for POST /api/today-plan. */
export const TodayPlanRequestSchema = z.object({
  student: ProfileBriefSchema,
  minutes: z
    .number()
    .int()
    .refine((m) => (TIME_BUDGETS as readonly number[]).includes(m), "Pick one of the time options"),
  nextChapter: z.string().max(200),
  milestone: z.string().max(200),
  deadlines: z.array(z.string().max(200)).max(3),
  skillsToBuild: z.array(z.string().max(60)).max(8),
});

export type TodayTask = z.infer<typeof TodayTaskSchema>;
export type TodayPlan = z.infer<typeof TodayPlanSchema>;
export type TodayPlanRequest = z.infer<typeof TodayPlanRequestSchema>;
export type TodayPlanResponse = { ok: true; plan: TodayPlan };
