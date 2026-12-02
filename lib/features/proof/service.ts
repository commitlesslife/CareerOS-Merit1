import "server-only";
import { generateJSON } from "@/lib/gemini";
import { fetchPublicRepos, fetchRepoSnapshot } from "@/lib/github";
import { verifySnippet } from "@/lib/github-files";
import { isSafeHttpsUrl } from "@/lib/url";
import { buildAuditPrompt, buildVivaPrompt, PROOF_SYSTEM } from "./prompts";
import {
  RepoAuditSchema,
  VivaGradeSchema,
  type ProofRequest,
  type ProofResponse,
  type RepoAudit,
} from "./schemas";

/** Replaces any snippet the AI did not copy verbatim from the real file with "". */
export function groundVivaSnippets(
  audit: RepoAudit,
  files: { path: string; content: string }[]
): RepoAudit {
  const byPath = new Map(files.map((f) => [f.path, f.content]));
  return {
    ...audit,
    vivaQuestions: audit.vivaQuestions.map((q) => ({
      ...q,
      snippet: verifySnippet(q.snippet, byPath.get(q.file) ?? ""),
    })),
  };
}

/** Handles repo listing, AI repo audit and viva grading for Proof-of-Work. */
export async function runProofAction(req: ProofRequest): Promise<ProofResponse> {
  if (req.action === "repos") {
    const repos = await fetchPublicRepos(req.username);
    return {
      ok: true,
      kind: "repos",
      repos: repos
        .filter((r) => isSafeHttpsUrl(r.htmlUrl))
        .map(({ name, description, language, stars, pushedAt, htmlUrl }) => ({
          name,
          description,
          language,
          stars,
          pushedAt,
          htmlUrl,
        })),
    };
  }

  if (req.action === "audit") {
    const snapshot = await fetchRepoSnapshot(req.owner, req.repo);
    const raw = await generateJSON(
      buildAuditPrompt(`${snapshot.owner}/${snapshot.repo}`, snapshot.description, snapshot.files),
      RepoAuditSchema,
      { systemInstruction: PROOF_SYSTEM }
    );
    return {
      ok: true,
      kind: "audit",
      audit: groundVivaSnippets(raw, snapshot.files),
      filesReviewed: snapshot.files.map((f) => f.path),
    };
  }

  const grade = await generateJSON(
    buildVivaPrompt(req.question, req.file, req.snippet, req.answer),
    VivaGradeSchema,
    { systemInstruction: PROOF_SYSTEM }
  );
  return { ok: true, kind: "viva", grade };
}
