import { z } from "zod";
import { StudentProfileSchema } from "@/lib/schemas";
import type { AgentEvent, Opportunity, PendingApproval, WeeklyPlan } from "@/lib/types";

/** AI output: the Planner's plan for this week. */
export const WeeklyPlanDraftSchema = z.object({
  focus: z.string().min(1).max(200),
  tasks: z.array(z.string().min(1).max(160)).min(3).max(5),
});

/** Request body for POST /api/agent/cycle. */
export const AgentCycleRequestSchema = z.object({
  profile: StudentProfileSchema,
  liveSearch: z.boolean().default(false),
});

export type WeeklyPlanDraft = z.infer<typeof WeeklyPlanDraftSchema>;
export type AgentCycleRequest = z.infer<typeof AgentCycleRequestSchema>;

export type TelegramStatus = "sent" | "not-linked" | "not-configured" | "failed";

export interface LiveLead {
  title: string;
  uri: string;
}

/** Response of POST /api/agent/cycle — merged into the profile by the client. */
export interface AgentCycleResponse {
  ok: true;
  events: AgentEvent[];
  weeklyPlan: WeeklyPlan;
  newOpportunities: Opportunity[];
  newApprovals: PendingApproval[];
  liveLeads: LiveLead[];
  liveSummary: string;
  telegram: TelegramStatus;
}
