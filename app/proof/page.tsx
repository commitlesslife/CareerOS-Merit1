"use client";

import { AppShell } from "@/components/AppShell";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { ProofRepoPicker } from "@/components/proof/ProofRepoPicker";
import { ProofSkillGraphCard } from "@/components/proof/ProofSkillGraphCard";
import { ProofStagePanels } from "@/components/proof/ProofStagePanels";
import { useProofWorkspace } from "@/components/proof/useProofWorkspace";
import { SPEECH_LANG } from "@/lib/language";
import { useProfile } from "@/lib/store";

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
  const proof = useProofWorkspace();
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-2">
        <ProofRepoPicker
          username={proof.username}
          repos={proof.repos}
          selectedRepo={proof.selectedRepo}
          stageName={proof.stage.name}
          busy={proof.busy}
          error={proof.error}
          onUsernameChange={proof.setUsername}
          onLoadRepos={() => void proof.loadRepos()}
          onSelectRepo={proof.selectRepo}
          onAudit={() => void proof.audit()}
        />
        <ProofStagePanels
          stage={proof.stage}
          repoLabel={proof.repoLabel}
          speechLang={SPEECH_LANG[proof.profile.language]}
          onStartViva={proof.startViva}
          onVivaComplete={proof.finishViva}
          onRestart={proof.restart}
        />
      </div>
      <ProofSkillGraphCard skills={proof.profile.skills} />
    </div>
  );
}
