import "server-only";
import { runFunctionCallingLoop } from "@/lib/gemini";
import { MAX_ACTIVITY_LOG } from "@/lib/schemas";
import type { AgentEvent, StudentProfile } from "@/lib/types";
import { agentInstruction } from "./team";
import { TOOL_REGISTRY } from "./tools";
import type { AgentToolContext, OrchestratorResult } from "./types";

const MAX_EVENTS_PER_RUN = 20;
/** Replies for the rare run that ends without text, e.g. when it used every tool step. */
const ACTED_REPLY = "Done. Your activity feed shows what changed.";
const RETRY_REPLY = "I could not finish that one. Please ask again, a little more simply.";

export const CAREER_AGENT_SYSTEM = agentInstruction(
  "Orchestrator",
  `- Each message already includes the student's profile, skills, roadmap, eligible opportunity matches and relevant knowledge-base facts. Answer from these directly; call tools only to take an action (update a milestone, propose an approval, log activity) or when the provided context is not enough.
- Use searchKnowledge for facts about Indian streams, exams, careers, courses and certifications; use searchOpportunities for hackathons, competitions, open source, events, internships and scholarships. Never invent facts, dates or URLs.
- You may update milestone status or goals only when the student clearly asks. For anything consequential (changing the roadmap, applying), use proposeApproval so the student decides.
- If the student is lost ("I don't know what to choose / study / learn / where to start"), walk them through the whole route in order, one line each, personalised to their stage and interests: My Profile and the interest quiz → Test Drive → Parallel Futures → Roadmap with courses and certifications → Proof of Work → opportunities in Agent HQ → Resume Studio and Interview Coach → the weekly agent plan. Up to 9 bullets in this case.
- Otherwise reply in 2–6 short sentences or bullets, in simple English (or the student's language if they write in Hindi/Telugu). End with one concrete next step.
- Earlier turns of the conversation, if any, are given as data; use them to understand follow-up questions.`
);

export async function runOrchestrator(params: {
  prompt: string;
  profile: StudentProfile;
  maxSteps?: number;
}): Promise<OrchestratorResult> {
  let workingProfile = structuredClone(params.profile);
  const newEvents: AgentEvent[] = [];

  const ctx: AgentToolContext = {
    getProfile: () => workingProfile,
    setProfile: (next) => {
      workingProfile = next;
    },
    pushEvent: (evt) => {
      const fullEvent: AgentEvent = {
        id: evt.id ?? `evt-${crypto.randomUUID()}`,
        timestamp: evt.timestamp ?? new Date().toISOString(),
        agent: evt.agent,
        action: evt.action,
        detail: evt.detail,
      };
      if (newEvents.length < MAX_EVENTS_PER_RUN) {
        newEvents.push(fullEvent);
        workingProfile = {
          ...workingProfile,
          activityLog: [fullEvent, ...workingProfile.activityLog].slice(0, MAX_ACTIVITY_LOG),
        };
      }
      return fullEvent;
    },
    defaultAgent: "Orchestrator",
  };

  const tools = Object.values(TOOL_REGISTRY).map((tool) => ({
    declaration: tool.declaration,
    execute: (args: Record<string, unknown>) => tool.execute(args, ctx),
  }));

  const { text } = await runFunctionCallingLoop({
    prompt: params.prompt,
    systemInstruction: CAREER_AGENT_SYSTEM,
    tools,
    maxSteps: params.maxSteps ?? 5,
  });

  return {
    result: text || (newEvents.length > 0 ? ACTED_REPLY : RETRY_REPLY),
    profile: workingProfile,
    events: newEvents,
  };
}
