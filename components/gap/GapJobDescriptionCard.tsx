"use client";

import { useId } from "react";
import { LoaderCircle, Target } from "lucide-react";
import {
  Alert,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui";
import { SAMPLE_JOB_DESCRIPTION } from "@/lib/features/gap/sample";
import { MIN_JD_CHARS } from "@/lib/features/gap/schemas";

export interface GapJobDescriptionCardProps {
  jd: string;
  loading: boolean;
  error: string | null;
  onJdChange: (value: string) => void;
  onCompile: () => void;
}

/** Job-description input with character count, sample loader and the compile button. */
export function GapJobDescriptionCard({
  jd,
  loading,
  error,
  onJdChange,
  onCompile,
}: GapJobDescriptionCardProps) {
  const jdId = useId();
  const jdHelpId = useId();
  const length = jd.trim().length;
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2 text-brand-300">
          <Target className="h-5 w-5" aria-hidden="true" />
          <CardTitle>Which role do you want?</CardTitle>
        </div>
        <CardDescription>
          Your verified skills count fully; self-reported skills count about half. Verify skills in
          Proof of Work to raise your score.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <label htmlFor={jdId} className="text-sm font-medium text-ink-200">
          Job or internship description
        </label>
        <textarea
          id={jdId}
          rows={9}
          maxLength={8000}
          value={jd}
          aria-describedby={jdHelpId}
          onChange={(e) => onJdChange(e.target.value)}
          placeholder="Paste the full description from LinkedIn, Internshala, a careers page…"
          className="w-full rounded-xl border border-ink-700 bg-paper p-3 text-sm text-ink-100 placeholder:text-ink-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
        />
        <p id={jdHelpId} className="text-xs text-ink-400">
          {length}/8000 characters · minimum {MIN_JD_CHARS}
        </p>
        <div className="flex flex-wrap gap-2">
          <Button onClick={onCompile} disabled={loading || length < MIN_JD_CHARS}>
            {loading ? <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
            {loading ? "Compiling your gap…" : "Compile my gap"}
          </Button>
          <Button
            variant="ghost"
            onClick={() => onJdChange(SAMPLE_JOB_DESCRIPTION)}
            disabled={loading}
          >
            Try a sample SDE internship
          </Button>
        </div>
        {error ? <Alert>{error}</Alert> : null}
      </CardContent>
    </Card>
  );
}
