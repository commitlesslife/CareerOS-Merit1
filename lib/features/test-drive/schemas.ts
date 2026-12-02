import { z } from "zod";
import { ProfileBriefSchema } from "@/lib/features/profile-brief";
import { TEST_DRIVE_ROLE_IDS } from "./roles";

/** Number of decision rounds in one Test Drive. */
export const TEST_DRIVE_ROUNDS = 3;

const Situation = z.string().min(1).max(900);
const Question = z.string().min(1).max(300);
const Options = z.array(z.string().min(1).max(200)).min(3).max(3);

/** AI output: opening of a simulation. */
export const ScenarioOpeningSchema = z.object({
  title: z.string().min(1).max(120),
  setting: z.string().min(1).max(200),
  briefing: z.string().min(1).max(600),
  situation: Situation,
  question: Question,
  options: Options,
});

/** AI output: reaction to the student's answer plus the next decision. */
export const ScenarioNextSchema = z.object({
  reaction: z.string().min(1).max(600),
  situation: Situation,
  question: Question,
  options: Options,
});

export const TRAIT_KEYS = ["curiosity", "reasoning", "empathy", "composure", "creativity"] as const;

const TraitScore = z.number().int().min(0).max(100);

/** AI output: evaluation of how the student thought across all rounds. */
export const TestDriveEvaluationSchema = z.object({
  instinctScore: TraitScore,
  traits: z.object({
    curiosity: TraitScore,
    reasoning: TraitScore,
    empathy: TraitScore,
    composure: TraitScore,
    creativity: TraitScore,
  }),
  fitVerdict: z.enum(["strong", "promising", "explore-more"]),
  summary: z.string().min(1).max(800),
  strengthsObserved: z.array(z.string().min(1).max(160)).min(1).max(4),
  growthAreas: z.array(z.string().min(1).max(160)).min(1).max(3),
  realityCheck: z.string().min(1).max(700),
  nextStep: z.string().min(1).max(300),
});

export const TestDriveTurnSchema = z.object({
  situation: Situation,
  question: Question,
  answer: z.string().trim().min(1).max(600),
});

const ScenarioMetaSchema = z.object({
  title: z.string().min(1).max(120),
  setting: z.string().min(1).max(200),
});

const RoleIdSchema = z.enum(TEST_DRIVE_ROLE_IDS);

/** Request body for POST /api/test-drive. */
export const TestDriveRequestSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("start"),
    roleId: RoleIdSchema,
    student: ProfileBriefSchema,
  }),
  z.object({
    action: z.literal("respond"),
    roleId: RoleIdSchema,
    student: ProfileBriefSchema,
    scenario: ScenarioMetaSchema,
    turns: z.array(TestDriveTurnSchema).min(1).max(TEST_DRIVE_ROUNDS),
  }),
]);

export type ScenarioOpening = z.infer<typeof ScenarioOpeningSchema>;
export type ScenarioNext = z.infer<typeof ScenarioNextSchema>;
export type TestDriveEvaluation = z.infer<typeof TestDriveEvaluationSchema>;
export type TestDriveTurn = z.infer<typeof TestDriveTurnSchema>;
export type TestDriveRequest = z.infer<typeof TestDriveRequestSchema>;

/** Response body of POST /api/test-drive. */
export type TestDriveResponse =
  | { ok: true; kind: "opening"; step: ScenarioOpening }
  | { ok: true; kind: "next"; step: ScenarioNext }
  | { ok: true; kind: "result"; evaluation: TestDriveEvaluation };
