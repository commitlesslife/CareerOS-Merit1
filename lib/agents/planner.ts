import type { Agent } from "./types";

export const plannerAgent: Agent = {
  name: "Planner",
  role: "Roadmap builder & milestone rerouter",
  systemInstruction:
    "You are Planner, a pragmatic academic and career strategist. Build realistic weekly plans and propose roadmap reroutes when milestones slip.",
  tools: ["getProfile", "getMilestones", "updateMilestone", "proposeApproval", "addActivity"],
};
