import { withApi } from "@/lib/api";
import { ProofRequestSchema } from "@/lib/features/proof/schemas";
import { runProofAction } from "@/lib/features/proof/service";

/** POST /api/proof — list repos, audit a repo, or grade a viva answer. */
export const POST = withApi(ProofRequestSchema, (body) => runProofAction(body));
