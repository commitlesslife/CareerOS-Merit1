import { z } from "zod";
import { ProfileBriefSchema } from "@/lib/features/profile-brief";
import { MilestoneKindSchema, MilestoneSchema, SkillNodeSchema } from "@/lib/schemas";
import type { Milestone } from "@/lib/types";

const Line = (max: number) => z.string().min(1).max(max);

/** AI output: one milestone, scheduled relative to today. */
export const PlannedMilestoneSchema = z.object({
  title: Line(160),
  weeksFromNow: z.number().int().min(1).max(104),
  skills: z.array(Line(40)).max(5),
  kind: MilestoneKindSchema,
});

/** AI output: a fresh roadmap for the chosen path. */
export const RoadmapPlanSchema = z.object({
  summary: Line(500),
  milestones: z.array(PlannedMilestoneSchema).min(5).max(8),
});

/** AI output: a reroute proposal after milestones slipped. */
export const ReroutePlanSchema = z.object({
  summary: Line(500),
  changes: z.array(Line(200)).min(1).max(5),
  milestones: z.array(PlannedMilestoneSchema).min(2).max(8),
});

const StudentContext = {
  student: ProfileBriefSchema,
  chosenPath: z.string().trim().min(2).max(200),
  skills: z.array(SkillNodeSchema.pick({ name: true, level: true, verified: true })).max(50),
};

/** Request body for POST /api/roadmap. */
export const RoadmapRequestSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("generate"), ...StudentContext }),
  z.object({
    action: z.literal("reroute"),
    ...StudentContext,
    milestones: z.array(MilestoneSchema).min(1).max(50),
  }),
]);

export type PlannedMilestone = z.infer<typeof PlannedMilestoneSchema>;
export type RoadmapPlan = z.infer<typeof RoadmapPlanSchema>;
export type ReroutePlan = z.infer<typeof ReroutePlanSchema>;
export type RoadmapRequest = z.infer<typeof RoadmapRequestSchema>;

/** A reroute ready for the student to approve: concrete, dated milestones. */
export interface RerouteProposal {
  summary: string;
  changes: string[];
  milestones: Milestone[];
}

export type RoadmapResponse =
  | { ok: true; kind: "generated"; summary: string; milestones: Milestone[] }
  | { ok: true; kind: "reroute"; proposal: RerouteProposal };
