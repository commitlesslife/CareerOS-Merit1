import { withApi } from "@/lib/api";
import { IdentityRequestSchema } from "@/lib/features/identity/schemas";
import { buildIdentityKit } from "@/lib/features/identity/service";

/** POST /api/identity — draft the student's resume and LinkedIn copy from their real evidence. */
export const POST = withApi(IdentityRequestSchema, (body) => buildIdentityKit(body));
