import { withApi } from "@/lib/api";
import { runAgentCycle } from "@/lib/features/agent/cycle";
import { AgentCycleRequestSchema } from "@/lib/features/agent/cycle-schemas";

/** POST /api/agent/cycle — run one weekly multi-agent cycle (proposals only; user approves). */
export const POST = withApi(AgentCycleRequestSchema, (body) => runAgentCycle(body));
