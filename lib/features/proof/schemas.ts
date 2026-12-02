import { z } from "zod";
import { GITHUB_REPO_PATTERN, GITHUB_USERNAME_PATTERN } from "@/lib/github-files";

export const VIVA_QUESTION_COUNT = 3;
/** Average viva score needed to mark audited skills as verified. */
export const VIVA_PASS_SCORE = 60;

const Username = z.string().trim().regex(GITHUB_USERNAME_PATTERN, "Invalid GitHub username");
const RepoName = z
  .string()
  .trim()
  .regex(GITHUB_REPO_PATTERN, "Invalid repository name")
  .refine((r) => r !== "." && r !== "..", "Invalid repository name");

/** AI output: audit of a repository and viva questions about the student's own code. */
export const RepoAuditSchema = z.object({
  summary: z.string().min(1).max(600),
  stack: z.array(z.string().min(1).max(40)).max(8),
  skills: z
    .array(
      z.object({
        name: z.string().min(1).max(40),
        level: z.number().int().min(0).max(100),
        evidence: z.string().min(1).max(240),
      })
    )
    .min(1)
    .max(6),
  strengths: z.array(z.string().min(1).max(200)).min(1).max(3),
  improvements: z.array(z.string().min(1).max(200)).min(1).max(3),
  vivaQuestions: z
    .array(
      z.object({
        question: z.string().min(1).max(300),
        file: z.string().min(1).max(200),
        snippet: z.string().max(1200),
        skill: z.string().min(1).max(40),
      })
    )
    .min(VIVA_QUESTION_COUNT)
    .max(VIVA_QUESTION_COUNT),
});

/** AI output: grading of one viva answer. */
export const VivaGradeSchema = z.object({
  score: z.number().int().min(0).max(100),
  verdict: z.enum(["pass", "partial", "fail"]),
  feedback: z.string().min(1).max(500),
  tip: z.string().min(1).max(300),
});

/** Request body for POST /api/proof. */
export const ProofRequestSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("repos"), username: Username }),
  z.object({ action: z.literal("audit"), owner: Username, repo: RepoName }),
  z.object({
    action: z.literal("viva"),
    question: z.string().trim().min(1).max(300),
    snippet: z.string().max(1200),
    file: z.string().max(200),
    answer: z.string().trim().min(1).max(1500),
  }),
]);

export type RepoAudit = z.infer<typeof RepoAuditSchema>;
export type VivaGrade = z.infer<typeof VivaGradeSchema>;
export type ProofRequest = z.infer<typeof ProofRequestSchema>;

export interface RepoListItem {
  name: string;
  description: string | null;
  language: string | null;
  stars: number;
  pushedAt: string;
  htmlUrl: string;
}

export type ProofResponse =
  | { ok: true; kind: "repos"; repos: RepoListItem[] }
  | { ok: true; kind: "audit"; audit: RepoAudit; filesReviewed: string[] }
  | { ok: true; kind: "viva"; grade: VivaGrade };

/** Average of viva scores (0 when none). */
export function averageScore(scores: number[]): number {
  if (scores.length === 0) return 0;
  return Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
}
