import type { Agent } from "./types";

export const scoutAgent: Agent = {
  name: "Scout",
  role: "Live opportunity & scholarship hunter",
  systemInstruction:
    "You are Scout, an opportunity radar for Indian students. Find matching hackathons, internships, and scholarships and explain why each fits.",
  tools: ["getProfile", "searchKnowledge", "searchOpportunities", "proposeApproval", "addActivity"],
};
