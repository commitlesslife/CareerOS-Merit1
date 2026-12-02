import { withApi } from "@/lib/api";
import { ParentBriefRequestSchema } from "@/lib/features/parents/schemas";
import { createParentBrief } from "@/lib/features/parents/service";

/** POST /api/parent-brief — explain a chosen career path to parents in their language. */
export const POST = withApi(ParentBriefRequestSchema, (body) => createParentBrief(body));
