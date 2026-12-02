"use client";

import { useState } from "react";
import { Check, Copy, ShieldCheck } from "lucide-react";
import { Badge, Button, Card, CardContent, CardHeader, CardTitle } from "@/components/ui";
import type { GapResponse } from "@/lib/features/gap/schemas";

type Analysis = GapResponse["analysis"];

const PRIORITY_BADGE = { high: "rose", medium: "amber", low: "default" } as const;

function scoreTone(score: number): string {
  if (score >= 80) return "border-emerald-400 text-emerald-200";
  if (score >= 50) return "border-amber-400 text-amber-200";
  return "border-rose-400 text-rose-200";
}

export interface GapReportViewProps {
  analysis: Analysis;
  addedToRoadmap: boolean;
  onAddToRoadmap: () => void;
}

/** Renders the Hireability Gap report and 4-week sprint. */
export function GapReportView({ analysis, addedToRoadmap, onAddToRoadmap }: GapReportViewProps) {
  const [copied, setCopied] = useState(false);

  const copyBullets = async () => {
    try {
      await navigator.clipboard.writeText(analysis.resumeBullets.map((b) => `• ${b}`).join("\n"));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="space-y-6" aria-live="polite">
      <Card>
        <CardContent className="flex flex-col gap-6 pt-6 md:flex-row md:items-center">
          <div
            role="img"
            aria-label={`Hireability score ${analysis.hireabilityScore} out of 100`}
            className={`flex h-28 w-28 shrink-0 flex-col items-center justify-center rounded-full border-4 ${scoreTone(analysis.hireabilityScore)}`}
          >
            <span className="text-3xl font-bold">{analysis.hireabilityScore}</span>
            <span className="text-xs text-ink-300">Hireability</span>
          </div>
          <div className="space-y-2">
            <h2 className="text-xl font-semibold text-ink-100">
              {analysis.targetRole}
              {analysis.company ? (
                <span className="text-ink-400"> · {analysis.company}</span>
              ) : null}
            </h2>
            <p className="text-sm leading-relaxed text-ink-200">{analysis.verdict}</p>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>You already have</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {analysis.matchedSkills.map((m) => (
                <li key={m.skill} className="text-sm">
                  <span className="inline-flex items-center gap-1.5 font-medium text-ink-100">
                    {m.skill}
                    {m.verified ? (
                      <Badge variant="emerald">
                        <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                        Verified
                      </Badge>
                    ) : null}
                  </span>
                  <p className="text-xs text-ink-300">{m.note}</p>
                </li>
              ))}
              {analysis.matchedSkills.length === 0 ? (
                <li className="text-sm text-ink-400">
                  No direct matches yet — the sprint fixes that.
                </li>
              ) : null}
            </ul>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Gaps to close</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {analysis.missingSkills.map((m) => (
                <li key={m.skill} className="text-sm">
                  <span className="inline-flex items-center gap-1.5 font-medium text-ink-100">
                    {m.skill}
                    <Badge variant={PRIORITY_BADGE[m.priority]}>{m.priority} priority</Badge>
                  </span>
                  <p className="text-xs text-ink-300">{m.why}</p>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      <section aria-labelledby="sprint-heading" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="sprint-heading" className="text-lg font-semibold text-ink-100">
            Your 4-week sprint
          </h2>
          <Button
            onClick={onAddToRoadmap}
            disabled={addedToRoadmap}
            variant={addedToRoadmap ? "secondary" : "primary"}
          >
            {addedToRoadmap ? <Check className="h-4 w-4" aria-hidden="true" /> : null}
            {addedToRoadmap ? "Added to roadmap" : "Add sprint to my roadmap"}
          </Button>
        </div>
        <ol className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {analysis.sprintWeeks.map((w) => (
            <li key={w.week} className="rounded-2xl border border-ink-800 bg-surface p-4">
              <p className="font-mono text-xs text-brand-300">Week {w.week}</p>
              <h3 className="mt-1 text-sm font-semibold text-ink-100">{w.focus}</h3>
              <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-ink-300">
                {w.tasks.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
              <p className="mt-3 text-xs text-emerald-200">
                <strong>Ship:</strong> {w.deliverable}
              </p>
            </li>
          ))}
        </ol>
      </section>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <CardTitle>Resume bullets</CardTitle>
              <Button variant="outline" size="sm" onClick={copyBullets}>
                {copied ? (
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                {copied ? "Copied" : "Copy"}
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <ul className="list-disc space-y-1.5 pl-5 text-sm text-ink-200">
              {analysis.resumeBullets.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Portfolio project: {analysis.projectIdea.title}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-ink-200">{analysis.projectIdea.description}</p>
            <ul className="flex flex-wrap gap-2" aria-label="Suggested stack">
              {analysis.projectIdea.stack.map((s) => (
                <li key={s}>
                  <Badge variant="outline">{s}</Badge>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
