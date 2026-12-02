import { withApi } from "@/lib/api";
import { InterviewRequestSchema } from "@/lib/features/interview/schemas";
import { runInterviewAction } from "@/lib/features/interview/service";

/** POST /api/interview — write a mock interview's questions, or score one answer. */
export const POST = withApi(InterviewRequestSchema, (body) => runInterviewAction(body));
