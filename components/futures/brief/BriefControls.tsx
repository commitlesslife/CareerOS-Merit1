"use client";

import { useId } from "react";
import { LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui";
import { LANGUAGE_LABELS } from "@/lib/language";
import type { Language, ParallelFuture } from "@/lib/types";

const LANGUAGES: Language[] = ["en", "hi", "te"];

interface FutureSelectProps {
  futures: ParallelFuture[];
  value: string;
  onChange: (futureId: string) => void;
}

/** Dropdown of the compared futures to explain. */
export function FutureSelect({ futures, value, onChange }: FutureSelectProps) {
  const selectId = useId();
  return (
    <div>
      <label htmlFor={selectId} className="text-sm font-medium text-ink-200">
        Path to explain
      </label>
      <select
        id={selectId}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-2 h-10 w-full rounded-xl border border-ink-700 bg-paper px-3 text-sm text-ink-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
      >
        {futures.map((f) => (
          <option key={f.id} value={f.id}>
            {f.title}
          </option>
        ))}
      </select>
    </div>
  );
}

interface LanguageToggleProps {
  value: Language;
  onChange: (lang: Language) => void;
}

/** Segmented control for the brief's language. */
export function LanguageToggle({ value, onChange }: LanguageToggleProps) {
  return (
    <fieldset>
      <legend className="text-sm font-medium text-ink-200">Language</legend>
      <div className="mt-2 inline-flex rounded-xl border border-ink-700 p-1">
        {LANGUAGES.map((lang) => (
          <button
            key={lang}
            type="button"
            aria-pressed={value === lang}
            onClick={() => onChange(lang)}
            className={`rounded-lg px-3 py-1.5 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 cursor-pointer ${
              value === lang
                ? "bg-brand-500 font-semibold text-ink-950"
                : "text-ink-200 hover:text-ink-50"
            }`}
          >
            {LANGUAGE_LABELS[lang]}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

interface ConcernInputProps {
  value: string;
  onChange: (concern: string) => void;
}

/** Optional free-text worry the brief should address. */
export function ConcernInput({ value, onChange }: ConcernInputProps) {
  const concernId = useId();
  return (
    <div>
      <label htmlFor={concernId} className="text-sm font-medium text-ink-200">
        What worries your parents most? <span className="text-ink-400">(optional)</span>
      </label>
      <input
        id={concernId}
        value={value}
        maxLength={300}
        onChange={(e) => onChange(e.target.value)}
        placeholder="e.g. Is design a real job? Will she earn as much as a doctor?"
        className="mt-2 h-10 w-full rounded-xl border border-ink-700 bg-paper px-3 text-sm text-ink-100 placeholder:text-ink-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
      />
    </div>
  );
}

/** Starts brief generation; shows a spinner while the Advocate writes. */
export function GenerateBriefButton({
  loading,
  onClick,
}: {
  loading: boolean;
  onClick: () => void;
}) {
  return (
    <Button onClick={onClick} disabled={loading}>
      {loading ? <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
      {loading ? "Advocate is writing…" : "Generate parent brief"}
    </Button>
  );
}
