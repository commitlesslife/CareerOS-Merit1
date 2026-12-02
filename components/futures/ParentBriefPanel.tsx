"use client";

import { useId, useState } from "react";
import { LoaderCircle, Printer, Users } from "lucide-react";
import { SpeakButton } from "@/components/SpeakButton";
import {
  Alert,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui";
import { useApiAction } from "@/lib/client/useApiAction";
import {
  parentBriefToSpeech,
  type ParentBriefRequest,
  type ParentBriefResponse,
} from "@/lib/features/parents/schemas";
import { LANGUAGE_LABELS, SPEECH_LANG } from "@/lib/language";
import type { Language, ParallelFuture } from "@/lib/types";

const LANGUAGES: Language[] = ["en", "hi", "te"];

export interface ParentBriefPanelProps {
  studentName: string;
  defaultLanguage: Language;
  futures: ParallelFuture[];
  defaultFutureId: string;
  onGenerated: (futureTitle: string, language: Language) => void;
}

/** Parent Mode: generates a printable, read-aloud brief for parents in en/hi/te. */
export function ParentBriefPanel({
  studentName,
  defaultLanguage,
  futures,
  defaultFutureId,
  onGenerated,
}: ParentBriefPanelProps) {
  const [language, setLanguage] = useState<Language>(defaultLanguage);
  const [futureId, setFutureId] = useState(defaultFutureId);
  const [concern, setConcern] = useState("");
  const api = useApiAction<ParentBriefRequest, ParentBriefResponse>("/api/parent-brief");
  const selectId = useId();
  const concernId = useId();

  const future = futures.find((f) => f.id === futureId) ?? futures[0];
  if (!future) return null;

  const generate = async () => {
    const res = await api.run({
      studentName,
      language,
      concern,
      future: {
        title: future.title,
        streamOrDegree: future.streamOrDegree,
        keyExams: future.keyExams,
        estimatedCostInr: future.estimatedCostInr,
        yearsToEarning: future.yearsToEarning,
        salaryRangeInr: future.salaryRangeInr,
        riskLevel: future.riskLevel,
        dayInLifeAt25: future.dayInLifeAt25,
      },
    });
    if (res) onGenerated(future.title, language);
  };

  const brief = api.data?.brief;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2 text-brand-300">
          <Users className="h-5 w-5" aria-hidden="true" />
          <CardTitle>Parent Mode</CardTitle>
        </div>
        <CardDescription>
          In many Indian families, parents make the final call. Generate an honest one-page brief
          they can read — or listen to — in their own language.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5 print:hidden">
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label htmlFor={selectId} className="text-sm font-medium text-ink-200">
              Path to explain
            </label>
            <select
              id={selectId}
              value={future.id}
              onChange={(e) => setFutureId(e.target.value)}
              className="mt-2 h-10 w-full rounded-xl border border-ink-700 bg-paper px-3 text-sm text-ink-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
            >
              {futures.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.title}
                </option>
              ))}
            </select>
          </div>
          <fieldset>
            <legend className="text-sm font-medium text-ink-200">Language</legend>
            <div className="mt-2 inline-flex rounded-xl border border-ink-700 p-1">
              {LANGUAGES.map((lang) => (
                <button
                  key={lang}
                  type="button"
                  aria-pressed={language === lang}
                  onClick={() => setLanguage(lang)}
                  className={`rounded-lg px-3 py-1.5 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 cursor-pointer ${
                    language === lang
                      ? "bg-brand-500 font-semibold text-ink-950"
                      : "text-ink-200 hover:text-ink-50"
                  }`}
                >
                  {LANGUAGE_LABELS[lang]}
                </button>
              ))}
            </div>
          </fieldset>
        </div>
        <div>
          <label htmlFor={concernId} className="text-sm font-medium text-ink-200">
            What worries your parents most? <span className="text-ink-400">(optional)</span>
          </label>
          <input
            id={concernId}
            value={concern}
            maxLength={300}
            onChange={(e) => setConcern(e.target.value)}
            placeholder="e.g. Is design a real job? Will she earn as much as a doctor?"
            className="mt-2 h-10 w-full rounded-xl border border-ink-700 bg-paper px-3 text-sm text-ink-100 placeholder:text-ink-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
          />
        </div>
        <Button onClick={generate} disabled={api.loading}>
          {api.loading ? (
            <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : null}
          {api.loading ? "Advocate is writing…" : "Generate parent brief"}
        </Button>
        {api.error ? <Alert>{api.error}</Alert> : null}
      </CardContent>

      {brief ? (
        <CardContent>
          <article
            aria-live="polite"
            lang={language}
            className="space-y-4 rounded-2xl border border-ink-700 bg-ink-950/60 p-5 print:border-0 print:bg-white print:text-black"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <h3 className="text-lg font-semibold text-brand-200 print:text-black">
                {brief.headline}
              </h3>
              <div className="flex gap-2 print:hidden">
                <SpeakButton text={parentBriefToSpeech(brief)} lang={SPEECH_LANG[language]} />
                <Button variant="outline" size="sm" onClick={() => window.print()}>
                  <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                  Print
                </Button>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-ink-200 print:text-black">{brief.summary}</p>
            <div className="grid gap-4 md:grid-cols-2">
              <section>
                <h4 className="text-sm font-semibold text-ink-100 print:text-black">
                  ₹ Cost & return
                </h4>
                <p className="mt-1 text-sm text-ink-300 print:text-black">{brief.costAndReturn}</p>
              </section>
              <section>
                <h4 className="text-sm font-semibold text-ink-100 print:text-black">
                  Job security
                </h4>
                <p className="mt-1 text-sm text-ink-300 print:text-black">{brief.jobSecurity}</p>
              </section>
            </div>
            <section>
              <h4 className="text-sm font-semibold text-ink-100 print:text-black">
                Your worries, answered
              </h4>
              <dl className="mt-2 space-y-3">
                {brief.fearsAnswered.map((f) => (
                  <div key={f.fear} className="rounded-xl bg-ink-900/70 p-3 print:bg-white">
                    <dt className="text-sm font-medium text-amber-200 print:text-black">
                      {f.fear}
                    </dt>
                    <dd className="mt-1 text-sm text-ink-300 print:text-black">{f.answer}</dd>
                  </div>
                ))}
              </dl>
            </section>
            <section>
              <h4 className="text-sm font-semibold text-ink-100 print:text-black">
                How you can help
              </h4>
              <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-ink-300 print:text-black">
                {brief.howParentsCanHelp.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            </section>
            <section>
              <h4 className="text-sm font-semibold text-ink-100 print:text-black">Honest risks</h4>
              <p className="mt-1 text-sm text-ink-300 print:text-black">{brief.honestRisks}</p>
            </section>
          </article>
        </CardContent>
      ) : null}
    </Card>
  );
}
