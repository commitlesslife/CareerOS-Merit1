"use client";

import { useId, useState } from "react";
import { LoaderCircle, Mic } from "lucide-react";
import { Alert, Button } from "@/components/ui";

const FIELD =
  "w-full rounded-xl border border-ink-700 bg-paper p-3 text-sm text-ink-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400";

export interface InterviewSetupProps {
  targetRole: string;
  onRoleChange: (role: string) => void;
  onStart: (jobDescription: string) => void;
  loading: boolean;
  error: string | null;
}

/** Choose the role (and optionally paste a job description) before the mock interview starts. */
export function InterviewSetup({
  targetRole,
  onRoleChange,
  onStart,
  loading,
  error,
}: InterviewSetupProps) {
  const [jobDescription, setJobDescription] = useState("");
  const roleId = useId();
  const jdId = useId();

  return (
    <form
      className="space-y-4"
      aria-busy={loading}
      onSubmit={(e) => {
        e.preventDefault();
        onStart(jobDescription);
      }}
    >
      <div className="space-y-1.5">
        <label htmlFor={roleId} className="text-sm font-medium text-ink-200">
          Role you&apos;re interviewing for
        </label>
        <input
          id={roleId}
          required
          minLength={2}
          maxLength={120}
          value={targetRole}
          onChange={(e) => onRoleChange(e.target.value)}
          placeholder="e.g. SDE Intern, Data Analyst, Junior Doctor"
          className={FIELD}
        />
      </div>
      <details className="rounded-xl border border-ink-800 p-3">
        <summary className="cursor-pointer text-sm font-medium text-ink-200">
          Paste the job description (optional, makes questions sharper)
        </summary>
        <label htmlFor={jdId} className="sr-only">
          Job description
        </label>
        <textarea
          id={jdId}
          rows={5}
          maxLength={6000}
          value={jobDescription}
          onChange={(e) => setJobDescription(e.target.value)}
          className={`${FIELD} mt-3`}
        />
      </details>
      <Button type="submit" disabled={loading || targetRole.trim().length < 2}>
        {loading ? (
          <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          <Mic className="h-4 w-4" aria-hidden="true" />
        )}
        {loading ? "Coach is preparing questions…" : "Start mock interview"}
      </Button>
      {error ? <Alert>{error}</Alert> : null}
    </form>
  );
}
