import "server-only";
import { generateJSON } from "@/lib/gemini";
import { toOnboardingPrefill } from "./prefill";
import { buildResumeImportPrompt, RESUME_IMPORT_SYSTEM } from "./prompts";
import {
  ResumeExtractSchema,
  type ResumeImportRequest,
  type ResumeImportResponse,
} from "./schemas";

/** Reads a resume once and returns onboarding answers. The resume itself is never stored. */
export async function importResume(req: ResumeImportRequest): Promise<ResumeImportResponse> {
  const attachments =
    req.kind === "pdf" ? [{ mimeType: "application/pdf", data: req.data }] : undefined;
  const extract = await generateJSON(buildResumeImportPrompt(req), ResumeExtractSchema, {
    systemInstruction: RESUME_IMPORT_SYSTEM,
    attachments,
  });
  return { ok: true, prefill: toOnboardingPrefill(extract) };
}
