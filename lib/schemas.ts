import { z } from "zod";
import { OpportunityTypeSchema } from "./opportunity-types";
import { IdentityKitSchema } from "./features/identity/records";
import { InterviewSessionSchema } from "./features/interview/records";
import { ApplicationSchema } from "./features/tracker/records";

const NameString = z.string().max(80);
const ShortString = z.string().max(500);
const LongString = z.string().max(4000);

/** Most recent activity-feed events kept on a profile. */
export const MAX_ACTIVITY_LOG = 200;

export const EducationLevelSchema = z.enum(["class10", "intermediate", "undergrad", "graduate"]);
export const LanguageSchema = z.enum(["en", "hi", "te"]);
export const MilestoneStatusSchema = z.enum(["todo", "done", "missed"]);
export { OpportunityTypeSchema } from "./opportunity-types";
export const OpportunityStatusSchema = z.enum(["suggested", "approved", "dismissed", "applied"]);
export const AgentNameSchema = z.enum([
  "Explorer",
  "Planner",
  "Scout",
  "Advocate",
  "Verifier",
  "Orchestrator",
]);
export const MilestoneKindSchema = z.enum(["learn", "build", "apply", "exam", "explore"]);
export const RiskLevelSchema = z.enum(["low", "medium", "high"]);
export const ApprovalActionTypeSchema = z.enum([
  "reroute_roadmap",
  "apply_opportunity",
  "send_telegram",
  "update_goal",
  "other",
]);
export const ApprovalStatusSchema = z.enum(["pending", "approved", "rejected"]);
export const DemoPersonaIdSchema = z.enum(["priya", "arjun"]);

export const TestDriveResultSchema = z.object({
  id: ShortString.min(1),
  role: NameString.min(1),
  scenarioTitle: ShortString.min(1),
  completedAt: ShortString.min(1),
  instinctScore: z.number().min(0).max(100),
  summary: LongString,
  strengthsObserved: z.array(ShortString).max(50),
  roleId: NameString.optional(),
  traits: z.record(NameString, z.number().min(0).max(100)).optional(),
  fitVerdict: z.enum(["strong", "promising", "explore-more"]).optional(),
  growthAreas: z.array(ShortString).max(10).optional(),
  realityCheck: LongString.optional(),
  nextStep: ShortString.optional(),
});

export const ParallelFutureSchema = z.object({
  id: ShortString.min(1),
  title: ShortString.min(1),
  streamOrDegree: ShortString.min(1),
  keyExams: z.array(ShortString).max(50),
  estimatedCostInr: ShortString,
  yearsToEarning: z.number().min(0).max(20),
  salaryRangeInr: ShortString,
  riskLevel: RiskLevelSchema,
  dayInLifeAt25: LongString,
  transferableSkills: z.array(ShortString).max(50).optional(),
  fitScore: z.number().min(0).max(100).optional(),
  fitReason: LongString.optional(),
  pros: z.array(ShortString).max(10).optional(),
  cons: z.array(ShortString).max(10).optional(),
  timeline: z
    .array(z.object({ age: z.number().int().min(10).max(40), title: ShortString.min(1) }))
    .max(12)
    .optional(),
});

export const FuturesInsightSchema = z.object({
  verdict: LongString,
  sharedSkills: z.array(ShortString).max(12),
  switchNote: LongString,
  comparedAt: ShortString.min(1),
});

export const MilestoneSchema = z.object({
  id: ShortString.min(1),
  title: ShortString.min(1),
  dueDate: ShortString.min(1),
  status: MilestoneStatusSchema,
  skills: z.array(ShortString).max(50),
  kind: MilestoneKindSchema.optional(),
});

export const RoadmapSchema = z.object({
  milestones: z.array(MilestoneSchema).max(50),
});

export const SkillNodeSchema = z.object({
  name: NameString.min(1),
  level: z.number().min(0).max(100),
  verified: z.boolean(),
  evidence: LongString.optional(),
});

export const GapReportSchema = z.object({
  id: ShortString.min(1),
  targetRole: ShortString.min(1),
  company: NameString.optional(),
  hireabilityScore: z.number().min(0).max(100),
  missingSkills: z.array(ShortString).max(50),
  sprintWeeks: z
    .array(
      z.object({
        week: z.number().int().min(1).max(52),
        focus: ShortString,
        deliverable: LongString,
        tasks: z.array(ShortString).max(10).optional(),
      })
    )
    .max(50),
  createdAt: ShortString.min(1),
  verdict: LongString.optional(),
  matchedSkills: z.array(ShortString).max(30).optional(),
  resumeBullets: z.array(ShortString).max(10).optional(),
  projectIdea: z
    .object({ title: ShortString, description: LongString, stack: z.array(NameString).max(10) })
    .optional(),
});

export const WeeklyPlanSchema = z.object({
  id: ShortString.min(1),
  weekOf: ShortString.min(1),
  focus: ShortString,
  tasks: z
    .array(
      z.object({
        id: ShortString.min(1),
        title: ShortString.min(1),
        done: z.boolean(),
      })
    )
    .max(50),
});

export const OpportunitySchema = z.object({
  id: ShortString.min(1),
  title: ShortString.min(1),
  type: OpportunityTypeSchema,
  deadline: ShortString.min(1),
  /** When applications usually open, for programmes that recur every year. */
  window: ShortString.optional(),
  link: ShortString,
  matchScore: z.number().min(0).max(100),
  matchReason: LongString,
  status: OpportunityStatusSchema,
});

export const PendingApprovalSchema = z.object({
  id: ShortString.min(1),
  agent: AgentNameSchema,
  title: ShortString.min(1),
  description: LongString,
  actionType: ApprovalActionTypeSchema,
  payload: z.record(z.string().max(80), z.unknown()).optional(),
  createdAt: ShortString.min(1),
  status: ApprovalStatusSchema,
});

export const AgentEventSchema = z.object({
  id: ShortString.optional(),
  timestamp: ShortString.min(1),
  agent: AgentNameSchema,
  action: ShortString.min(1),
  detail: LongString,
});

export const StudentProfileSchema = z.object({
  id: ShortString.min(1),
  name: NameString,
  age: z.number().int().min(5).max(99),
  educationLevel: EducationLevelSchema,
  branch: ShortString,
  college: ShortString,
  city: NameString,
  state: NameString,
  language: LanguageSchema,
  interests: z.array(ShortString).max(50),
  strengths: z.array(ShortString).max(50),
  favouriteSubjects: z.array(ShortString).max(50),
  goals: LongString,
  githubUsername: NameString,
  telegramChatId: ShortString,
  testDriveResults: z.array(TestDriveResultSchema).max(50),
  futures: z.array(ParallelFutureSchema).max(50),
  futuresInsight: FuturesInsightSchema.optional(),
  chosenPath: ShortString,
  roadmap: RoadmapSchema,
  skills: z.array(SkillNodeSchema).max(50),
  gapReports: z.array(GapReportSchema).max(50),
  weeklyPlans: z.array(WeeklyPlanSchema).max(50),
  opportunities: z.array(OpportunitySchema).max(50),
  pendingApprovals: z.array(PendingApprovalSchema).max(50),
  activityLog: z.array(AgentEventSchema).max(MAX_ACTIVITY_LOG),
  // Added after launch: defaults keep profiles saved by earlier versions valid.
  identityKit: IdentityKitSchema.optional(),
  interviewSessions: z.array(InterviewSessionSchema).max(20).default([]),
  applications: z.array(ApplicationSchema).max(50).default([]),
});
