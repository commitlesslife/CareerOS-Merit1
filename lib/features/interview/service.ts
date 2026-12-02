import "server-only";
import { generateJSON } from "@/lib/gemini";
import { buildFeedbackPrompt, buildQuestionsPrompt, INTERVIEW_SYSTEM } from "./prompts";
import {
  AnswerFeedbackSchema,
  QuestionSetSchema,
  type InterviewResponse,
  type ParsedInterviewRequest,
} from "./schemas";

/** Runs one Interview Coach step: write a question set, or score an answer. */
export async function runInterviewAction(req: ParsedInterviewRequest): Promise<InterviewResponse> {
  if (req.action === "questions") {
    const { questions } = await generateJSON(buildQuestionsPrompt(req), QuestionSetSchema, {
      systemInstruction: INTERVIEW_SYSTEM,
    });
    return { ok: true, kind: "questions", questions };
  }

  const feedback = await generateJSON(buildFeedbackPrompt(req), AnswerFeedbackSchema, {
    systemInstruction: INTERVIEW_SYSTEM,
  });
  return { ok: true, kind: "feedback", feedback };
}
