"use client";

import { useState } from "react";
import { makeEvent } from "@/lib/client/activity";
import { useApiAction } from "@/lib/client/useApiAction";
import {
  averageScore,
  VIVA_PASS_SCORE,
  type ProofRequest,
  type ProofResponse,
  type RepoAudit,
  type RepoListItem,
} from "@/lib/features/proof/schemas";
import { mergeAuditedSkills } from "@/lib/features/proof/skills";
import { useProfile } from "@/lib/store";

/** Where the student is in the connect → audit → viva → result flow. */
export type ProofStage =
  | { name: "repos" }
  | { name: "audited"; audit: RepoAudit; filesReviewed: string[] }
  | { name: "viva"; audit: RepoAudit; filesReviewed: string[] }
  | { name: "done"; audit: RepoAudit; score: number; passed: boolean };

function skillNames(audit: RepoAudit): string {
  return audit.skills.map((s) => s.name).join(", ");
}

function vivaEventDetail(repoLabel: string, audit: RepoAudit, score: number, passed: boolean) {
  const outcome = passed
    ? `Verified ${skillNames(audit)}.`
    : "Skills recorded as unverified; retry after reviewing the tips.";
  return `${repoLabel}: viva average ${score}/100. ${outcome}`;
}

/** State and actions for the Proof of Work flow: load repos, audit one, run the viva. */
export function useProofWorkspace() {
  const { profile, updateProfile } = useProfile();
  const [username, setUsername] = useState(profile.githubUsername);
  const [repos, setRepos] = useState<RepoListItem[] | null>(null);
  const [selectedRepo, setSelectedRepo] = useState<string | null>(null);
  const [stage, setStage] = useState<ProofStage>({ name: "repos" });
  const api = useApiAction<ProofRequest, ProofResponse>("/api/proof");
  const repoLabel = `${username.trim()}/${selectedRepo ?? ""}`;

  const loadRepos = async () => {
    const trimmed = username.trim();
    if (!trimmed) return;
    setStage({ name: "repos" });
    setSelectedRepo(null);
    const res = await api.run({ action: "repos", username: trimmed });
    if (res?.kind !== "repos") return;
    setRepos(res.repos);
    if (trimmed !== profile.githubUsername) updateProfile({ githubUsername: trimmed });
  };

  const selectRepo = (name: string) => {
    setSelectedRepo(name);
    setStage({ name: "repos" });
  };

  const audit = async () => {
    if (!selectedRepo) return;
    const res = await api.run({ action: "audit", owner: username.trim(), repo: selectedRepo });
    if (res?.kind !== "audit") return;
    setStage({ name: "audited", audit: res.audit, filesReviewed: res.filesReviewed });
    const detail = `Found ${skillNames(res.audit)}. Viva questions ready.`;
    updateProfile({
      activityLog: [makeEvent("Verifier", `Audited ${repoLabel}`, detail), ...profile.activityLog],
    });
  };

  const startViva = () => {
    if (stage.name === "audited") setStage({ ...stage, name: "viva" });
  };

  const finishViva = (auditResult: RepoAudit, scores: number[]) => {
    const score = averageScore(scores);
    const passed = score >= VIVA_PASS_SCORE;
    updateProfile({
      skills: mergeAuditedSkills(profile.skills, auditResult.skills, passed, repoLabel),
      activityLog: [
        makeEvent(
          "Verifier",
          passed ? "Skills verified" : "Viva not passed yet",
          vivaEventDetail(repoLabel, auditResult, score, passed)
        ),
        ...profile.activityLog,
      ],
    });
    setStage({ name: "done", audit: auditResult, score, passed });
  };

  const restart = () => setStage({ name: "repos" });

  return {
    profile,
    username,
    setUsername,
    repos,
    selectedRepo,
    stage,
    repoLabel,
    busy: api.loading,
    error: api.error,
    loadRepos,
    selectRepo,
    audit,
    startViva,
    finishViva,
    restart,
  };
}
