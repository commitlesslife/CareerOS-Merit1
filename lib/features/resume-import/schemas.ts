import { z } from "zod";
import type { OnboardingInput } from "@/lib/features/onboarding";
import { EducationLevelSchema } from "@/lib/schemas";

/** Largest resume PDF we accept (2 MB), and its size once base64-encoded. */
export const MAX_RESUME_PDF_BYTES = 2 * 1024 * 1024;
const MAX_BASE64_LENGTH = Math.ceil(MAX_RESUME_PDF_BYTES / 3) * 4;
const BASE64 = /^[A-Za-z0-9+/]+={0,2}$/;
/** Every PDF starts with "%PDF", which is "JVBER" in base64. */
const PDF_MAGIC = "JVBER";

/** Request body for POST /api/resume-import: pasted text or a PDF file. */
export const ResumeImportRequestSchema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("text"),
    text: z
      .string()
      .trim()
      .min(80, "Paste a little more of your resume so we can read it")
      .max(20_000, "That resume is too long. Paste the first two pages."),
  }),
  z.object({
    kind: z.literal("pdf"),
    data: z
      .string()
      .max(MAX_BASE64_LENGTH, "Resume PDFs must be 2 MB or smaller")
      .regex(BASE64, "That file could not be read")
      .refine((v) => v.startsWith(PDF_MAGIC), "That file is not a PDF"),
  }),
]);

/**
 * What the model reads from a resume. Contact details are deliberately absent.
 * `course` is the board (Class 10), the stream (Intermediate) or the degree (college).
 */
export const ResumeExtractSchema = z.object({
  name: z.string().max(80),
  educationLevel: EducationLevelSchema,
  course: z.string().max(60),
  specialisation: z.string().max(60),
  year: z.string().max(20),
  college: z.string().max(160),
  city: z.string().max(80),
  state: z.string().max(60),
  interests: z.array(z.string().max(60)).max(10),
  strengths: z.array(z.string().max(60)).max(10),
  favouriteSubjects: z.array(z.string().max(60)).max(10),
  githubUsername: z.string().max(39),
  goals: z.string().max(300),
});

export type ResumeImportRequest = z.infer<typeof ResumeImportRequestSchema>;
export type ResumeExtract = z.infer<typeof ResumeExtractSchema>;
export type ResumeImportResponse = { ok: true; prefill: Partial<OnboardingInput> };
