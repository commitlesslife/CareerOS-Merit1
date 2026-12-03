import { AgentChatRequestSchema } from "@/lib/agents/chat-schemas";
import { buildChatPrompt } from "@/lib/agents/context";
import { runOrchestrator } from "@/lib/agents/orchestrator";
import { withApi } from "@/lib/api";
import { todayIso } from "@/lib/dates";

/** POST /api/agent — the Career Agent chat used by Agent HQ and Ask CareerOS. */
export const POST = withApi(AgentChatRequestSchema, async ({ prompt, profile, history }) => {
  const output = await runOrchestrator({
    // Pre-fetched context (RAG) lets the agent answer in one call; tools are for actions.
    prompt: buildChatPrompt({ profile, question: prompt, history, today: todayIso() }),
    profile,
  });
  return { ok: true, ...output };
});
