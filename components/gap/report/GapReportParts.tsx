"use client";

import { ShieldCheck } from "lucide-react";
import { Badge, Card, CardContent, CardHeader, CardTitle } from "@/components/ui";
import type { GapResponse } from "@/lib/features/gap/schemas";

export type Analysis = GapResponse["analysis"];

const PRIORITY_BADGE = { high: "rose", medium: "amber", low: "default" } as const;

/** Ring colour for the hireability score: green from 80, amber from 50, otherwise rose. */
export function scoreTone(score: number): string {
  if (score >= 80) return "border-emerald-400 text-emerald-200";
  if (score >= 50) return "border-amber-400 text-amber-200";
  return "border-rose-400 text-rose-200";
}

/** Score dial plus target role, company and the one-line verdict. */
export function ScoreSummary({ analysis }: { analysis: Analysis }) {
  return (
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
            {analysis.company ? <span className="text-ink-400"> · {analysis.company}</span> : null}
          </h2>
          <p className="text-sm leading-relaxed text-ink-200">{analysis.verdict}</p>
        </div>
      </CardContent>
    </Card>
  );
}

/** Skills the student already has, flagging verified ones. */
function MatchedSkills({ skills }: { skills: Analysis["matchedSkills"] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>You already have</CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="space-y-2">
          {skills.map((m) => (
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
          {skills.length === 0 ? (
            <li className="text-sm text-ink-400">No direct matches yet — the sprint fixes that.</li>
          ) : null}
        </ul>
      </CardContent>
    </Card>
  );
}

/** Missing skills with their priority. */
function MissingSkills({ skills }: { skills: Analysis["missingSkills"] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Gaps to close</CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="space-y-2">
          {skills.map((m) => (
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
  );
}

/** Side-by-side cards: matched skills and gaps to close. */
export function SkillComparison({ analysis }: { analysis: Analysis }) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <MatchedSkills skills={analysis.matchedSkills} />
      <MissingSkills skills={analysis.missingSkills} />
    </div>
  );
}

/** Suggested portfolio project and its stack. */
export function ProjectIdeaCard({ idea }: { idea: Analysis["projectIdea"] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Portfolio project: {idea.title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm text-ink-200">{idea.description}</p>
        <ul className="flex flex-wrap gap-2" aria-label="Suggested stack">
          {idea.stack.map((s) => (
            <li key={s}>
              <Badge variant="outline">{s}</Badge>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
