import type { AgentTool } from "../types";
import {
  addActivityTool,
  getProfileTool,
  proposeApprovalTool,
  updateProfileTool,
} from "./profile-tools";
import { getMilestonesTool, updateMilestoneTool } from "./roadmap-tools";
import { searchKnowledgeTool, searchOpportunitiesTool } from "./search-tools";

export const TOOL_REGISTRY: Record<string, AgentTool> = {
  getProfile: getProfileTool,
  updateProfile: updateProfileTool,
  addActivity: addActivityTool,
  proposeApproval: proposeApprovalTool,
  getMilestones: getMilestonesTool,
  updateMilestone: updateMilestoneTool,
  searchKnowledge: searchKnowledgeTool,
  searchOpportunities: searchOpportunitiesTool,
};
