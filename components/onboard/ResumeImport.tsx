"use client";

import { useId } from "react";
import { FileUp, LoaderCircle } from "lucide-react";
import { Alert, Button } from "@/components/ui";
import type { OnboardingInput } from "@/lib/features/onboarding";
import { useResumeImport, type ResumeImportState } from "./useResumeImport";

function FilePicker({ importer }: { importer: ResumeImportState }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium text-ink-100">
        Upload your resume <span className="text-ink-400">(PDF or text, up to 2 MB)</span>
      </label>
      <input
        id={id}
        type="file"
        accept=".pdf,.txt,.md,application/pdf,text/plain"
        disabled={importer.loading}
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file) void importer.importFile(file);
        }}
        className="mt-1.5 block w-full cursor-pointer text-sm text-ink-300 file:mr-3 file:cursor-pointer file:rounded-xl file:border-0 file:bg-brand-500 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-ink-950 hover:file:bg-brand-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
      />
    </div>
  );
}

function PasteBox({ importer }: { importer: ResumeImportState }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium text-ink-100">
        …or paste the text
      </label>
      <textarea
        id={id}
        rows={4}
        maxLength={20_000}
        value={importer.text}
        onChange={(e) => importer.setText(e.target.value)}
        className="mt-1.5 w-full rounded-xl border border-ink-700 bg-paper p-3 text-sm text-ink-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
      />
      <Button
        type="button"
        variant="secondary"
        size="sm"
        className="mt-2"
        disabled={importer.loading || importer.text.trim() === ""}
        onClick={() => void importer.importText()}
      >
        Fill from pasted text
      </Button>
    </div>
  );
}

function ImportStatus({ importer }: { importer: ResumeImportState }) {
  if (importer.error) return <Alert title="Could not read that resume">{importer.error}</Alert>;
  return (
    <p aria-live="polite" className="flex items-center gap-2 text-sm text-ink-300">
      {importer.loading ? (
        <>
          <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
          Reading your resume…
        </>
      ) : null}
      {!importer.loading && importer.filled !== null
        ? `Filled ${importer.filled} answers. Check each step before you continue.`
        : null}
    </p>
  );
}

/** Optional shortcut above step 1: read a resume once and pre-fill all four steps. */
export function ResumeImport({
  onPrefill,
}: {
  onPrefill: (answers: Partial<OnboardingInput>) => void;
}) {
  const importer = useResumeImport(onPrefill);
  return (
    <details className="rounded-2xl border border-dashed border-ink-700 bg-surface/60 p-4">
      <summary className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-ink-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400">
        <FileUp className="h-4 w-4 text-brand-400" aria-hidden="true" />
        Have a resume? Let CareerOS fill this in for you
      </summary>
      <div className="mt-4 space-y-4">
        <p className="text-xs text-ink-400">
          Gemini reads it once to fill the four steps. We don&apos;t keep the file, and phone
          numbers or emails are never copied. You can check and change every answer.
        </p>
        <FilePicker importer={importer} />
        <PasteBox importer={importer} />
        <ImportStatus importer={importer} />
      </div>
    </details>
  );
}
