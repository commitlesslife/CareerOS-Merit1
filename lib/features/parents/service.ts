import "server-only";
import { generateJSON } from "@/lib/gemini";
import { buildParentBriefPrompt, PARENT_BRIEF_SYSTEM } from "./prompts";
import { ParentBriefSchema, type ParentBriefRequest, type ParentBriefResponse } from "./schemas";

/** Generates a parent-facing brief for a career path in English, Hindi or Telugu. */
export async function createParentBrief(req: ParentBriefRequest): Promise<ParentBriefResponse> {
  const brief = await generateJSON(buildParentBriefPrompt(req), ParentBriefSchema, {
    systemInstruction: PARENT_BRIEF_SYSTEM,
  });
  return { ok: true, brief };
}
