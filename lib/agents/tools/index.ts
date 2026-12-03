import type { AgentTool } from "../types";
import {
  addActivityTool,
  getProfileTool,
  proposeApprovalTool,
  updateProfileTool,
} from "./profile-tools";
import { getMilestonesTool, updateMilestoneTool } from "./roadmap-tools";
import { searchKnowledgeTool, searchOpportunitiesTool } from "./search-tools";

/** Every tool the Career Agent can call, by the name Gemini sees. */
export const TOOL_REGISTRY = {
  getProfile: getProfileTool,
  updateProfile: updateProfileTool,
  addActivity: addActivityTool,
  proposeApproval: proposeApprovalTool,
  getMilestones: getMilestonesTool,
  updateMilestone: updateMilestoneTool,
  searchKnowledge: searchKnowledgeTool,
  searchOpportunities: searchOpportunitiesTool,
} satisfies Record<string, AgentTool>;
