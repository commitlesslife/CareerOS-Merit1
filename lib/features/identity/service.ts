import "server-only";
import { generateJSON } from "@/lib/gemini";
import { buildIdentityPrompt, IDENTITY_SYSTEM } from "./prompts";
import { IdentityDraftSchema, type IdentityRequest, type IdentityResponse } from "./schemas";

/**
 * Drafts the student's resume and LinkedIn copy. The model writes the prose;
 * verified skills and education always come from the request (our records).
 */
export async function buildIdentityKit(req: IdentityRequest): Promise<IdentityResponse> {
  const draft = await generateJSON(buildIdentityPrompt(req), IdentityDraftSchema, {
    systemInstruction: IDENTITY_SYSTEM,
  });
  return {
    ok: true,
    kit: {
      ...draft,
      verifiedSkills: req.verifiedSkills,
      learningSkills: req.learningSkills,
      education: req.education || "Education details not added yet",
      generatedAt: new Date().toISOString(),
    },
  };
}
