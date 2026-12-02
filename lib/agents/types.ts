import type { FunctionDeclaration } from "@google/genai";
import type { AgentEvent, AgentName, StudentProfile } from "@/lib/types";

export interface AgentToolContext {
  getProfile: () => StudentProfile;
  setProfile: (next: StudentProfile) => void;
  pushEvent: (event: Omit<AgentEvent, "timestamp"> & { timestamp?: string }) => AgentEvent;
  defaultAgent: AgentName;
}

export interface AgentTool {
  name: string;
  declaration: FunctionDeclaration;
  execute: (
    args: Record<string, unknown>,
    ctx: AgentToolContext
  ) => Promise<Record<string, unknown>> | Record<string, unknown>;
}

export interface Agent {
  name: AgentName;
  role: string;
  systemInstruction: string;
  tools: string[];
}

export interface OrchestratorResult {
  result: string;
  profile: StudentProfile;
  events: AgentEvent[];
}
