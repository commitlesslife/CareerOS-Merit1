import { withApi } from "@/lib/api";
import { FuturesRequestSchema } from "@/lib/features/futures/schemas";
import { compareFutures } from "@/lib/features/futures/service";

/** POST /api/futures — compare 2–3 career paths as parallel futures. */
export const POST = withApi(FuturesRequestSchema, (body) => compareFutures(body));
