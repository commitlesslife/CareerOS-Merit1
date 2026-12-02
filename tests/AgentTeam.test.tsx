// @vitest-environment jsdom
import React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AgentTeam, agentActivity } from "@/components/agent/AgentTeam";
import type { AgentEvent } from "@/lib/types";

const event = (agent: AgentEvent["agent"]) => ({ agent }) as AgentEvent;

describe("agentActivity", () => {
  it("prefers working over done, and done over waiting", () => {
    expect(agentActivity(true, true)).toBe("working");
    expect(agentActivity(true, false)).toBe("working");
    expect(agentActivity(false, true)).toBe("done");
    expect(agentActivity(false, false)).toBe("waiting");
  });
});

describe("AgentTeam", () => {
  it("announces only the agent that is working now while a cycle runs", () => {
    render(<AgentTeam liveEvents={[event("Scout"), event("Planner")]} running />);

    const working = screen.getAllByText("(working now)");
    expect(working).toHaveLength(1);
    expect(working[0].closest("li")).toHaveTextContent("Planner");
  });

  it("announces nobody once the cycle has stopped", () => {
    render(<AgentTeam liveEvents={[event("Scout")]} running={false} />);

    expect(screen.queryByText("(working now)")).not.toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(6);
  });
});
