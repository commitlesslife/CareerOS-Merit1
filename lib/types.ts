import type { z } from "zod";
import type {
  AgentEventSchema,
  AgentNameSchema,
  ApprovalActionTypeSchema,
  ApprovalStatusSchema,
  DemoPersonaIdSchema,
  EducationLevelSchema,
  FuturesInsightSchema,
  GapReportSchema,
  LanguageSchema,
  MilestoneSchema,
  MilestoneStatusSchema,
  OpportunitySchema,
  OpportunityStatusSchema,
  OpportunityTypeSchema,
  ParallelFutureSchema,
  PendingApprovalSchema,
  RiskLevelSchema,
  RoadmapSchema,
  SkillNodeSchema,
  StudentProfileSchema,
  TestDriveResultSchema,
  WeeklyPlanSchema,
} from "./schemas";

export type EducationLevel = z.infer<typeof EducationLevelSchema>;
export type Language = z.infer<typeof LanguageSchema>;
export type MilestoneStatus = z.infer<typeof MilestoneStatusSchema>;
export type OpportunityType = z.infer<typeof OpportunityTypeSchema>;
export type OpportunityStatus = z.infer<typeof OpportunityStatusSchema>;
export type AgentName = z.infer<typeof AgentNameSchema>;
export type RiskLevel = z.infer<typeof RiskLevelSchema>;
export type ApprovalActionType = z.infer<typeof ApprovalActionTypeSchema>;
export type ApprovalStatus = z.infer<typeof ApprovalStatusSchema>;
export type DemoPersonaId = z.infer<typeof DemoPersonaIdSchema>;

export type TestDriveResult = z.infer<typeof TestDriveResultSchema>;
export type ParallelFuture = z.infer<typeof ParallelFutureSchema>;
export type FuturesInsight = z.infer<typeof FuturesInsightSchema>;
export type Milestone = z.infer<typeof MilestoneSchema>;
export type Roadmap = z.infer<typeof RoadmapSchema>;
export type SkillNode = z.infer<typeof SkillNodeSchema>;
export type GapReport = z.infer<typeof GapReportSchema>;
export type WeeklyPlan = z.infer<typeof WeeklyPlanSchema>;
export type Opportunity = z.infer<typeof OpportunitySchema>;
export type PendingApproval = z.infer<typeof PendingApprovalSchema>;
export type AgentEvent = z.infer<typeof AgentEventSchema>;
export type StudentProfile = z.infer<typeof StudentProfileSchema>;
