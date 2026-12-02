import { withApi } from "@/lib/api";
import { TodayPlanRequestSchema } from "@/lib/features/base-camp/schemas";
import { planToday } from "@/lib/features/base-camp/service";

/** POST /api/today-plan — turn the time a student has today into a short plan. */
export const POST = withApi(TodayPlanRequestSchema, (body) => planToday(body));
