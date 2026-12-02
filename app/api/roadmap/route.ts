import { withApi } from "@/lib/api";
import { RoadmapRequestSchema } from "@/lib/features/roadmap/schemas";
import { runRoadmapAction } from "@/lib/features/roadmap/service";

/** POST /api/roadmap — generate a roadmap or propose a reroute for slipped milestones. */
export const POST = withApi(RoadmapRequestSchema, (body) => runRoadmapAction(body));
