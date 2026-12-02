import { z } from "zod";
import { ProfileBriefSchema } from "@/lib/features/profile-brief";
import { INTERVIEW_QUESTIONS, QuestionKindSchema } from "./records";

const Text = (max: number) => z.string().trim().min(1).max(max);

/** One interview question with what a strong answer should cover. */
export const InterviewQuestionSchema = z.object({
  question: Text(400),
  kind: QuestionKindSchema,
  lookFor: Text(300),
});

/** AI output: the question set for one mock interview. */
export const QuestionSetSchema = z.object({
  questions: z.array(InterviewQuestionSchema).min(3).max(INTERVIEW_QUESTIONS),
});

/** AI output: the Coach's feedback on one answer. */
export const AnswerFeedbackSchema = z.object({
  score: z.number().int().min(0).max(10),
  strengths: z.array(Text(200)).max(4),
  improvements: z.array(Text(200)).max(4),
  modelAnswer: Text(1200),
});

const TargetRole = z.string().trim().min(2, "Name the role you're preparing for").max(120);

/** Request body for POST /api/interview. */
export const InterviewRequestSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("questions"),
    student: ProfileBriefSchema,
    targetRole: TargetRole,
    skills: z.array(z.string().max(60)).max(30),
    jobDescription: z.string().trim().max(6000).default(""),
  }),
  z.object({
    action: z.literal("evaluate"),
    student: ProfileBriefSchema,
    targetRole: TargetRole,
    question: InterviewQuestionSchema,
    answer: z.string().trim().min(10, "Answer in at least a full sentence").max(4000),
  }),
]);

export type InterviewQuestion = z.infer<typeof InterviewQuestionSchema>;
export type AnswerFeedback = z.infer<typeof AnswerFeedbackSchema>;
export type InterviewRequest = z.input<typeof InterviewRequestSchema>;
export type ParsedInterviewRequest = z.infer<typeof InterviewRequestSchema>;
export type InterviewResponse =
  | { ok: true; kind: "questions"; questions: InterviewQuestion[] }
  | { ok: true; kind: "feedback"; feedback: AnswerFeedback };
