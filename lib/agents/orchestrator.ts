import "server-only";
import { runFunctionCallingLoop } from "@/lib/gemini";
import type { AgentEvent, AgentName, StudentProfile } from "@/lib/types";
import { TOOL_REGISTRY } from "./tools";
import type { Agent, AgentToolContext, OrchestratorResult } from "./types";

const MAX_EVENTS_PER_RUN = 20;

const DEFAULT_SYSTEM_INSTRUCTION = `You are the CareerOS Career Agent — a warm, honest personal career companion for Indian students, coordinating specialist agents (Explorer, Planner, Scout, Advocate, Verifier).
- Each message already includes the student's profile, skills, roadmap, eligible opportunity matches and relevant knowledge-base facts. Answer from these directly; call tools only to take an action (update a milestone, propose an approval, log activity) or when the provided context is not enough.
- Use searchKnowledge for facts about Indian streams, exams, careers, courses and certifications; use searchOpportunities for hackathons, competitions, open source, events, internships and scholarships. Never invent facts, dates or URLs.
- You may update milestone status or goals only when the student clearly asks. For anything consequential (changing the roadmap, applying), use proposeApproval so the student decides.
- If the student is lost ("I don't know what to choose / study / learn / where to start"), walk them through the whole route in order, one line each, personalised to their stage and interests: My Profile and the interest quiz → Test Drive → Parallel Futures → Roadmap with courses and certifications → Proof of Work → opportunities in Agent HQ → Resume Studio and Interview Coach → the weekly agent plan. Up to 9 bullets in this case.
- Otherwise reply in 2–6 short sentences or bullets, in simple English (or the student's language if they write in Hindi/Telugu). End with one concrete next step.`;

export async function runOrchestrator(params: {
  prompt: string;
  profile: StudentProfile;
  agent?: Agent;
  maxSteps?: number;
}): Promise<OrchestratorResult> {
  let workingProfile: StudentProfile = JSON.parse(JSON.stringify(params.profile)) as StudentProfile;
  const newEvents: AgentEvent[] = [];
  const defaultAgent: AgentName = params.agent?.name ?? "Orchestrator";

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
          activityLog: [fullEvent, ...workingProfile.activityLog].slice(0, 200),
        };
      }
      return fullEvent;
    },
    defaultAgent,
  };

  const allowedToolNames = params.agent?.tools ?? Object.keys(TOOL_REGISTRY);
  const tools = allowedToolNames
    .map((name) => TOOL_REGISTRY[name])
    .filter(Boolean)
    .map((tool) => ({
      declaration: tool.declaration,
      execute: (args: Record<string, unknown>) => tool.execute(args, ctx),
    }));

  const { text } = await runFunctionCallingLoop({
    prompt: params.prompt,
    systemInstruction: params.agent?.systemInstruction ?? DEFAULT_SYSTEM_INSTRUCTION,
    tools,
    maxSteps: params.maxSteps ?? 5,
  });

  return {
    result: text,
    profile: workingProfile,
    events: newEvents,
  };
}
