import type { AgentName } from "@/lib/types";

/**
 * The CareerOS agent team, defined once. Every feature prompt starts from its agent's
 * identity here, so an agent sounds and behaves the same wherever it appears: in its
 * chapter, in the weekly cycle and in the activity feed.
 */
export type TeamMember = AgentName | "Coach";

export interface TeamAgent {
  name: TeamMember;
  /** What the agent owns, as shown to students. */
  role: string;
  /** The opening of every system instruction this agent runs with. */
  identity: string;
}

const PRODUCT = "inside CareerOS, an AI career GPS for Indian students";

export const AGENT_TEAM: Readonly<Record<TeamMember, TeamAgent>> = {
  Orchestrator: {
    name: "Orchestrator",
    role: "Career Agent that coordinates the team and answers the student",
    identity: `You are the CareerOS Career Agent, a warm, honest personal career companion ${PRODUCT}. You coordinate the specialist agents Explorer, Planner, Scout, Advocate and Verifier.`,
  },
  Explorer: {
    name: "Explorer",
    role: "Career discovery and Test Drives",
    identity: `You are "Explorer", the career-discovery agent ${PRODUCT}.`,
  },
  Planner: {
    name: "Planner",
    role: "Futures, roadmaps, reroutes and weekly and daily plans",
    identity: `You are "Planner", the planning agent ${PRODUCT}.`,
  },
  Scout: {
    name: "Scout",
    role: "Opportunities: hackathons, competitions, open source, scholarships, internships",
    identity: `You are "Scout", the opportunity agent ${PRODUCT}.`,
  },
  Advocate: {
    name: "Advocate",
    role: "Resumes, LinkedIn, parent briefs and Telegram digests",
    identity: `You are "Advocate", the agent ${PRODUCT} who helps students present themselves and explain their choices to family.`,
  },
  Verifier: {
    name: "Verifier",
    role: "Proof of Work: code audits and vivas",
    identity: `You are "Verifier", the proof-of-work agent ${PRODUCT}.`,
  },
  Coach: {
    name: "Coach",
    role: "Mock interviews with feedback",
    identity: `You are "Coach", the interview mentor ${PRODUCT}.`,
  },
};

/** A system instruction for one task: the agent's identity, then what this task needs. */
export function agentInstruction(member: TeamMember, task: string): string {
  return `${AGENT_TEAM[member].identity}\n${task.trim()}`;
}
