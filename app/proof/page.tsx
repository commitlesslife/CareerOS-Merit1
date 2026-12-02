"use client";

import { useId, useState } from "react";
import { LoaderCircle, ShieldCheck } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { AuditReport } from "@/components/proof/AuditReport";
import { RepoList } from "@/components/proof/RepoList";
import { VivaRunner } from "@/components/proof/VivaRunner";
import { SkillGraph } from "@/components/SkillGraph";
import {
  Alert,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui";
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
import { SPEECH_LANG } from "@/lib/language";
import { useProfile } from "@/lib/store";

type Stage =
  | { name: "repos" }
  | { name: "audited"; audit: RepoAudit; filesReviewed: string[] }
  | { name: "viva"; audit: RepoAudit; filesReviewed: string[] }
  | { name: "done"; audit: RepoAudit; score: number; passed: boolean };

export default function ProofPage() {
  const { profile, hydrated } = useProfile();
  return (
    <AppShell
      title="Proof of Work"
      description="Don't claim skills — prove them. We read your real code, then you defend it in a short viva."
    >
      <ErrorBoundary title="Proof of Work hit a problem">
        {/* Remount once the stored profile is loaded or the persona changes. */}
        <ProofWorkspace key={`${profile.id}-${hydrated}`} />
      </ErrorBoundary>
    </AppShell>
  );
}

function ProofWorkspace() {
  const { profile, updateProfile } = useProfile();
  const [username, setUsername] = useState(profile.githubUsername);
  const [repos, setRepos] = useState<RepoListItem[] | null>(null);
  const [selectedRepo, setSelectedRepo] = useState<string | null>(null);
  const [stage, setStage] = useState<Stage>({ name: "repos" });
  const api = useApiAction<ProofRequest, ProofResponse>("/api/proof");
  const usernameId = useId();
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

  const audit = async () => {
    if (!selectedRepo) return;
    const res = await api.run({ action: "audit", owner: username.trim(), repo: selectedRepo });
    if (res?.kind !== "audit") return;
    setStage({ name: "audited", audit: res.audit, filesReviewed: res.filesReviewed });
    updateProfile({
      activityLog: [
        makeEvent(
          "Verifier",
          `Audited ${repoLabel}`,
          `Found ${res.audit.skills.map((s) => s.name).join(", ")}. Viva questions ready.`
        ),
        ...profile.activityLog,
      ],
    });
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
          `${repoLabel}: viva average ${score}/100. ${
            passed
              ? `Verified ${auditResult.skills.map((s) => s.name).join(", ")}.`
              : "Skills recorded as unverified; retry after reviewing the tips."
          }`
        ),
        ...profile.activityLog,
      ],
    });
    setStage({ name: "done", audit: auditResult, score, passed });
  };

  const busy = api.loading;

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-2">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2 text-brand-300">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              <CardTitle>1. Connect your GitHub</CardTitle>
            </div>
            <CardDescription>
              Public repositories only — nothing is stored on our servers.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <form
              className="flex flex-wrap items-end gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                void loadRepos();
              }}
            >
              <div className="min-w-52 flex-1">
                <label htmlFor={usernameId} className="text-sm font-medium text-ink-200">
                  GitHub username
                </label>
                <input
                  id={usernameId}
                  value={username}
                  maxLength={39}
                  autoComplete="off"
                  spellCheck={false}
                  onChange={(e) => setUsername(e.target.value)}
                  className="mt-1.5 h-10 w-full rounded-xl border border-ink-700 bg-paper px-3 text-sm text-ink-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
                />
              </div>
              <Button type="submit" disabled={busy || !username.trim()}>
                Load repositories
              </Button>
            </form>
            {repos ? (
              <RepoList
                repos={repos}
                selected={selectedRepo}
                disabled={busy}
                onSelect={(name) => {
                  setSelectedRepo(name);
                  setStage({ name: "repos" });
                }}
              />
            ) : null}
            {selectedRepo && stage.name === "repos" ? (
              <Button onClick={audit} disabled={busy}>
                {busy ? <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
                {busy ? "Verifier is reading your code…" : `Audit ${selectedRepo}`}
              </Button>
            ) : null}
            {busy && stage.name === "repos" && !selectedRepo ? (
              <p role="status" className="text-sm text-ink-300">
                Loading repositories…
              </p>
            ) : null}
            {api.error && stage.name !== "viva" ? <Alert>{api.error}</Alert> : null}
          </CardContent>
        </Card>

        {stage.name === "audited" || stage.name === "viva" ? (
          <Card>
            <CardHeader>
              <CardTitle>2. Code audit — {repoLabel}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <AuditReport audit={stage.audit} filesReviewed={stage.filesReviewed} />
              {stage.name === "audited" ? (
                <Button onClick={() => setStage({ ...stage, name: "viva" })}>
                  Start 3-question viva
                </Button>
              ) : null}
            </CardContent>
          </Card>
        ) : null}

        {stage.name === "viva" ? (
          <Card>
            <CardHeader>
              <CardTitle>3. Viva — defend your code</CardTitle>
              <CardDescription>
                Answer out loud or type. Average {VIVA_PASS_SCORE}+ verifies these skills.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <VivaRunner
                questions={stage.audit.vivaQuestions}
                speechLang={SPEECH_LANG[profile.language]}
                onComplete={(scores) => finishViva(stage.audit, scores)}
              />
            </CardContent>
          </Card>
        ) : null}

        {stage.name === "done" ? (
          <Card className={stage.passed ? "border-emerald-500/50" : "border-amber-500/50"}>
            <CardHeader>
              <CardTitle>{stage.passed ? "Skills verified" : "Not verified yet"}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3" aria-live="polite">
              <Badge variant={stage.passed ? "emerald" : "amber"}>
                Viva average {stage.score}/100
              </Badge>
              <p className="text-sm text-ink-200">
                {stage.passed
                  ? `${stage.audit.skills.map((s) => s.name).join(", ")} are now marked Verified in your skill graph — the Gap Compiler and Agent give verified skills more weight.`
                  : "Your skills are recorded as self-reported. Review the tips and run the viva again — no penalty."}
              </p>
              <Button variant="secondary" onClick={() => setStage({ name: "repos" })}>
                Verify another repository
              </Button>
            </CardContent>
          </Card>
        ) : null}
      </div>

      <Card className="h-fit">
        <CardHeader>
          <CardTitle>Your skill graph</CardTitle>
          <CardDescription>
            {profile.skills.filter((s) => s.verified).length} of {profile.skills.length} skills
            verified
          </CardDescription>
        </CardHeader>
        <CardContent>
          <SkillGraph skills={profile.skills} />
        </CardContent>
      </Card>
    </div>
  );
}
