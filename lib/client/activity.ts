import type { AgentEvent, AgentName } from "@/lib/types";
import { newId } from "./http";

/** Creates an agent activity-feed event stamped with the current time. */
export function makeEvent(agent: AgentName, action: string, detail: string): AgentEvent {
  return {
    id: newId("evt"),
    timestamp: new Date().toISOString(),
    agent,
    action: action.slice(0, 500),
    detail: detail.slice(0, 4000),
  };
}
