import { AuditReport } from "@/components/proof/AuditReport";
import { VivaRunner } from "@/components/proof/VivaRunner";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui";
import { VIVA_PASS_SCORE, type RepoAudit } from "@/lib/features/proof/schemas";
import type { SpeechLang } from "@/lib/language";
import type { ProofStage } from "./useProofWorkspace";

type AuditStage = Extract<ProofStage, { name: "audited" | "viva" }>;
type DoneStage = Extract<ProofStage, { name: "done" }>;

export interface ProofStagePanelsProps {
  stage: ProofStage;
  repoLabel: string;
  speechLang: SpeechLang;
  onStartViva: () => void;
  onVivaComplete: (audit: RepoAudit, scores: number[]) => void;
  onRestart: () => void;
}

function AuditCard({
  stage,
  repoLabel,
  onStartViva,
}: {
  stage: AuditStage;
  repoLabel: string;
  onStartViva: () => void;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>2. Code audit — {repoLabel}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        <AuditReport audit={stage.audit} filesReviewed={stage.filesReviewed} />
        {stage.name === "audited" ? (
          <Button onClick={onStartViva}>Start 3-question viva</Button>
        ) : null}
      </CardContent>
    </Card>
  );
}

function VivaCard({
  audit,
  speechLang,
  onComplete,
}: {
  audit: RepoAudit;
  speechLang: SpeechLang;
  onComplete: (scores: number[]) => void;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>3. Viva — defend your code</CardTitle>
        <CardDescription>
          Answer out loud or type. Average {VIVA_PASS_SCORE}+ verifies these skills.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <VivaRunner
          questions={audit.vivaQuestions}
          speechLang={speechLang}
          onComplete={onComplete}
        />
      </CardContent>
    </Card>
  );
}

function ResultCard({ stage, onRestart }: { stage: DoneStage; onRestart: () => void }) {
  const verifiedNames = stage.audit.skills.map((s) => s.name).join(", ");
  const message = stage.passed
    ? `${verifiedNames} are now marked Verified in your skill graph — the Gap Compiler and Agent give verified skills more weight.`
    : "Your skills are recorded as self-reported. Review the tips and run the viva again — no penalty.";
  return (
    <Card className={stage.passed ? "border-emerald-500/50" : "border-amber-500/50"}>
      <CardHeader>
        <CardTitle>{stage.passed ? "Skills verified" : "Not verified yet"}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3" aria-live="polite">
        <Badge variant={stage.passed ? "emerald" : "amber"}>Viva average {stage.score}/100</Badge>
        <p className="text-sm text-ink-200">{message}</p>
        <Button variant="secondary" onClick={onRestart}>
          Verify another repository
        </Button>
      </CardContent>
    </Card>
  );
}

/** Steps 2–3 of Proof of Work: the audit report, the viva and the verification result. */
export function ProofStagePanels({
  stage,
  repoLabel,
  speechLang,
  onStartViva,
  onVivaComplete,
  onRestart,
}: ProofStagePanelsProps) {
  switch (stage.name) {
    case "repos":
      return null;
    case "audited":
    case "viva":
      return (
        <>
          <AuditCard stage={stage} repoLabel={repoLabel} onStartViva={onStartViva} />
          {stage.name === "viva" ? (
            <VivaCard
              audit={stage.audit}
              speechLang={speechLang}
              onComplete={(scores) => onVivaComplete(stage.audit, scores)}
            />
          ) : null}
        </>
      );
    case "done":
      return <ResultCard stage={stage} onRestart={onRestart} />;
  }
}
