import { ArrowRight, RotateCcw } from "lucide-react";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  LinkButton,
  Progress,
} from "@/components/ui";
import { TRAIT_KEYS, type TestDriveEvaluation } from "@/lib/features/test-drive/schemas";

const VERDICT_COPY: Record<
  TestDriveEvaluation["fitVerdict"],
  { label: string; variant: "emerald" | "teal" | "amber" }
> = {
  strong: { label: "Strong natural fit", variant: "emerald" },
  promising: { label: "Promising fit", variant: "teal" },
  "explore-more": { label: "Explore more", variant: "amber" },
};

const TRAIT_LABELS: Record<(typeof TRAIT_KEYS)[number], string> = {
  curiosity: "Curiosity",
  reasoning: "Reasoning",
  empathy: "Empathy",
  composure: "Composure under pressure",
  creativity: "Creativity",
};

export interface TestDriveResultViewProps {
  roleTitle: string;
  scenarioTitle: string;
  evaluation: TestDriveEvaluation;
  onTryAnother: () => void;
}

/** Shows the Explorer agent's evaluation of a completed Test Drive. */
export function TestDriveResultView({
  roleTitle,
  scenarioTitle,
  evaluation,
  onTryAnother,
}: TestDriveResultViewProps) {
  const verdict = VERDICT_COPY[evaluation.fitVerdict];
  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="teal">{roleTitle}</Badge>
          <Badge variant={verdict.variant}>{verdict.label}</Badge>
        </div>
        <CardTitle className="text-xl">Your instincts in “{scenarioTitle}”</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex flex-col gap-6 md:flex-row md:items-center">
          <div
            className="flex h-28 w-28 shrink-0 flex-col items-center justify-center rounded-full border-4 border-brand-400/70 bg-brand-500/10"
            aria-label={`Instinct score ${evaluation.instinctScore} out of 100`}
            role="img"
          >
            <span className="text-3xl font-bold text-brand-200">{evaluation.instinctScore}</span>
            <span className="text-xs text-ink-300">/ 100</span>
          </div>
          <p className="text-base leading-relaxed text-ink-100">{evaluation.summary}</p>
        </div>

        <section aria-labelledby="traits-heading" className="grid gap-3 sm:grid-cols-2">
          <h3 id="traits-heading" className="sr-only">
            Trait scores
          </h3>
          {TRAIT_KEYS.map((key) => (
            <Progress key={key} value={evaluation.traits[key]} label={TRAIT_LABELS[key]} />
          ))}
        </section>

        <div className="grid gap-4 md:grid-cols-2">
          <section className="rounded-xl border border-emerald-500/25 bg-emerald-500/5 p-4">
            <h3 className="text-sm font-semibold text-emerald-200">What you did well</h3>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-ink-200">
              {evaluation.strengthsObserved.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </section>
          <section className="rounded-xl border border-amber-500/25 bg-amber-500/5 p-4">
            <h3 className="text-sm font-semibold text-amber-200">Room to grow</h3>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-ink-200">
              {evaluation.growthAreas.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </section>
        </div>

        <section className="rounded-xl border border-ink-800 bg-ink-900/50 p-4">
          <h3 className="text-sm font-semibold text-ink-100">Reality check</h3>
          <p className="mt-1 text-sm leading-relaxed text-ink-300">{evaluation.realityCheck}</p>
          <p className="mt-3 text-sm text-brand-200">
            <strong>This week:</strong> {evaluation.nextStep}
          </p>
        </section>

        <div className="flex flex-wrap gap-3">
          <Button variant="secondary" onClick={onTryAnother}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Test drive another career
          </Button>
          <LinkButton href="/futures">
            Compare my futures
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </LinkButton>
        </div>
      </CardContent>
    </Card>
  );
}
