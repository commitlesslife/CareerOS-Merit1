import { z } from "zod";

/** Upper bound on questions in one mock interview. */
export const INTERVIEW_QUESTIONS = 5;

const Text = (max: number) => z.string().trim().min(1).max(max);

export const QuestionKindSchema = z.enum(["technical", "behavioural", "situational"]);

/** One answered question with the Coach's feedback, as saved on the profile. */
export const InterviewAnswerSchema = z.object({
  question: Text(400),
  kind: QuestionKindSchema,
  answer: Text(4000),
  score: z.number().int().min(0).max(10),
  strengths: z.array(Text(200)).max(4),
  improvements: z.array(Text(200)).max(4),
  modelAnswer: Text(1200),
});

/** A completed (or partly completed) mock interview. */
export const InterviewSessionSchema = z.object({
  id: Text(80),
  targetRole: Text(120),
  createdAt: z.string().max(40),
  answers: z.array(InterviewAnswerSchema).max(INTERVIEW_QUESTIONS),
});

export type QuestionKind = z.infer<typeof QuestionKindSchema>;
export type InterviewAnswer = z.infer<typeof InterviewAnswerSchema>;
export type InterviewSession = z.infer<typeof InterviewSessionSchema>;

/** Average score (0–10, one decimal) across a session's answers; 0 when unanswered. */
export function sessionScore(session: Pick<InterviewSession, "answers">): number {
  if (session.answers.length === 0) return 0;
  const total = session.answers.reduce((sum, a) => sum + a.score, 0);
  return Math.round((total / session.answers.length) * 10) / 10;
}
