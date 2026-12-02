"use client";

import { useId } from "react";
import { LoaderCircle, ShieldCheck } from "lucide-react";
import { RepoList } from "@/components/proof/RepoList";
import {
  Alert,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui";
import type { RepoListItem } from "@/lib/features/proof/schemas";
import type { ProofStage } from "./useProofWorkspace";

export interface ProofRepoPickerProps {
  username: string;
  repos: RepoListItem[] | null;
  selectedRepo: string | null;
  stageName: ProofStage["name"];
  busy: boolean;
  error: string | null;
  onUsernameChange: (value: string) => void;
  onLoadRepos: () => void;
  onSelectRepo: (name: string) => void;
  onAudit: () => void;
}

interface UsernameFormProps {
  username: string;
  busy: boolean;
  onUsernameChange: (value: string) => void;
  onLoadRepos: () => void;
}

function UsernameForm({ username, busy, onUsernameChange, onLoadRepos }: UsernameFormProps) {
  const usernameId = useId();
  return (
    <form
      className="flex flex-wrap items-end gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        onLoadRepos();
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
          onChange={(e) => onUsernameChange(e.target.value)}
          className="mt-1.5 h-10 w-full rounded-xl border border-ink-700 bg-paper px-3 text-sm text-ink-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
        />
      </div>
      <Button type="submit" disabled={busy || !username.trim()}>
        Load repositories
      </Button>
    </form>
  );
}

function AuditButton({
  repo,
  busy,
  onAudit,
}: {
  repo: string;
  busy: boolean;
  onAudit: () => void;
}) {
  return (
    <Button onClick={onAudit} disabled={busy}>
      {busy ? <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
      {busy ? "Verifier is reading your code…" : `Audit ${repo}`}
    </Button>
  );
}

/** Step 1 of Proof of Work: enter a GitHub username, pick a repository and start the audit. */
export function ProofRepoPicker({
  username,
  repos,
  selectedRepo,
  stageName,
  busy,
  error,
  onUsernameChange,
  onLoadRepos,
  onSelectRepo,
  onAudit,
}: ProofRepoPickerProps) {
  const choosing = stageName === "repos";
  return (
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
        <UsernameForm
          username={username}
          busy={busy}
          onUsernameChange={onUsernameChange}
          onLoadRepos={onLoadRepos}
        />
        {repos ? (
          <RepoList repos={repos} selected={selectedRepo} disabled={busy} onSelect={onSelectRepo} />
        ) : null}
        {selectedRepo && choosing ? (
          <AuditButton repo={selectedRepo} busy={busy} onAudit={onAudit} />
        ) : null}
        {busy && choosing && !selectedRepo ? (
          <p role="status" className="text-sm text-ink-300">
            Loading repositories…
          </p>
        ) : null}
        {error && stageName !== "viva" ? <Alert>{error}</Alert> : null}
      </CardContent>
    </Card>
  );
}
