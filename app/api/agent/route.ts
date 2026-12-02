import { z } from "zod";
import { buildChatPrompt } from "@/lib/agents/context";
import { todayIso } from "@/lib/features/roadmap/milestones";
import { withApi } from "@/lib/api";
import { advocateAgent } from "@/lib/agents/advocate";
import { explorerAgent } from "@/lib/agents/explorer";
import { runOrchestrator } from "@/lib/agents/orchestrator";
import { plannerAgent } from "@/lib/agents/planner";
import { scoutAgent } from "@/lib/agents/scout";
import { DEMO_PERSONAS } from "@/lib/demo";
import { StudentProfileSchema } from "@/lib/schemas";

const RequestSchema = z.object({
  prompt: z.string().trim().min(1).max(2000),
  profile: StudentProfileSchema.optional(),
  agentName: z.enum(["Explorer", "Planner", "Scout", "Advocate"]).optional(),
});

const AGENT_MAP = {
  Explorer: explorerAgent,
  Planner: plannerAgent,
  Scout: scoutAgent,
  Advocate: advocateAgent,
};

export const POST = withApi(RequestSchema, async (body) => {
  const profile = body.profile ?? DEMO_PERSONAS.priya;
  const agent = body.agentName ? AGENT_MAP[body.agentName] : undefined;

  const output = await runOrchestrator({
    // Pre-fetched context (RAG) lets the agent answer in one call; tools are for actions.
    prompt: buildChatPrompt(profile, body.prompt, todayIso()),
    profile,
    agent,
  });

  return { ok: true, ...output };
});
