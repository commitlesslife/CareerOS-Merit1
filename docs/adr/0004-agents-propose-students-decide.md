# ADR 0004: Agents are defined once, propose, and wait for the student

- Status: Accepted
- Date: 2026-12-03

## Context

The problem statement asks for an AI career agent that connects everything and acts
proactively, while keeping users in control of important decisions. Early versions described
each agent separately in several prompts, and an agent could in principle change a roadmap or
apply on the student's behalf.

## Decision

- Each agent (Explorer, Planner, Scout, Advocate, Verifier, Coach and the coordinating Career
  Agent) is defined once in `lib/agents/team.ts`; feature prompts start from that identity with
  `agentInstruction`.
- The Career Agent chat uses Gemini function calling with a typed tool registry; each tool
  validates its own arguments.
- Anything consequential (rerouting the roadmap, shortlisting an opportunity) becomes a pending
  approval the student accepts or declines; payloads are re-validated on approval.
- The weekly cycle runs Planner, Scout, Planner, Advocate; independent model calls run in
  parallel, and the activity feed records every step.

## Consequences

- An agent behaves the same in its chapter, in the cycle and in the feed.
- No agent can change a plan or apply without the student's click.
- The cycle runs when the student starts it; a scheduler is future scope.
