import { withApi } from "@/lib/api";
import { GapRequestSchema } from "@/lib/features/gap/schemas";
import { compileGap } from "@/lib/features/gap/service";

/** POST /api/gap — compile a hireability gap report for a pasted job description. */
export const POST = withApi(GapRequestSchema, (body) => compileGap(body));
