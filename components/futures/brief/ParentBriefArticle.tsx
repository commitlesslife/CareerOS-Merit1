"use client";

import type { ReactNode } from "react";
import { Printer } from "lucide-react";
import { SpeakButton } from "@/components/SpeakButton";
import { Button } from "@/components/ui";
import { parentBriefToSpeech, type ParentBrief } from "@/lib/features/parents/schemas";
import { SPEECH_LANG } from "@/lib/language";
import type { Language } from "@/lib/types";

const TEXT = "text-sm text-ink-300 print:text-black";

/** A titled block of the brief. */
function BriefSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h4 className="text-sm font-semibold text-ink-100 print:text-black">{title}</h4>
      {children}
    </section>
  );
}

/** Each parental fear with the brief's answer. */
function FearsAnswered({ fears }: { fears: ParentBrief["fearsAnswered"] }) {
  return (
    <dl className="mt-2 space-y-3">
      {fears.map((f) => (
        <div key={f.fear} className="rounded-xl bg-ink-900/70 p-3 print:bg-white">
          <dt className="text-sm font-medium text-amber-200 print:text-black">{f.fear}</dt>
          <dd className={`mt-1 ${TEXT}`}>{f.answer}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Headline with read-aloud and print actions (actions hidden when printing). */
function BriefHeader({ brief, language }: ParentBriefArticleProps) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <h3 className="text-lg font-semibold text-brand-200 print:text-black">{brief.headline}</h3>
      <div className="flex gap-2 print:hidden">
        <SpeakButton text={parentBriefToSpeech(brief)} lang={SPEECH_LANG[language]} />
        <Button variant="outline" size="sm" onClick={() => window.print()}>
          <Printer className="h-3.5 w-3.5" aria-hidden="true" />
          Print
        </Button>
      </div>
    </div>
  );
}

export interface ParentBriefArticleProps {
  brief: ParentBrief;
  language: Language;
}

/** The printable one-page brief, written in the parents' language. */
export function ParentBriefArticle({ brief, language }: ParentBriefArticleProps) {
  return (
    <article
      aria-live="polite"
      lang={language}
      className="space-y-4 rounded-2xl border border-ink-700 bg-ink-950/60 p-5 print:border-0 print:bg-white print:text-black"
    >
      <BriefHeader brief={brief} language={language} />
      <p className="text-sm leading-relaxed text-ink-200 print:text-black">{brief.summary}</p>
      <div className="grid gap-4 md:grid-cols-2">
        <BriefSection title="₹ Cost & return">
          <p className={`mt-1 ${TEXT}`}>{brief.costAndReturn}</p>
        </BriefSection>
        <BriefSection title="Job security">
          <p className={`mt-1 ${TEXT}`}>{brief.jobSecurity}</p>
        </BriefSection>
      </div>
      <BriefSection title="Your worries, answered">
        <FearsAnswered fears={brief.fearsAnswered} />
      </BriefSection>
      <BriefSection title="How you can help">
        <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-ink-300 print:text-black">
          {brief.howParentsCanHelp.map((h) => (
            <li key={h}>{h}</li>
          ))}
        </ul>
      </BriefSection>
      <BriefSection title="Honest risks">
        <p className={`mt-1 ${TEXT}`}>{brief.honestRisks}</p>
      </BriefSection>
    </article>
  );
}
