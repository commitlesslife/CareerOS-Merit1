"use client";

import { useId } from "react";
import { LoaderCircle, Sparkles } from "lucide-react";
import { Alert, Button } from "@/components/ui";
import type { IdentityStudioState } from "./useIdentityKit";

/** Pick the target role and ask the Advocate to draft (or redraft) the identity kit. */
export function IdentityGenerator({ studio }: { studio: IdentityStudioState }) {
  const roleId = useId();
  const label = studio.kit ? "Redraft for this role" : "Draft my resume and LinkedIn";

  return (
    <form
      className="flex flex-wrap items-end gap-3"
      aria-busy={studio.loading}
      onSubmit={(e) => {
        e.preventDefault();
        void studio.generate();
      }}
    >
      <div className="min-w-60 flex-1 space-y-1.5">
        <label htmlFor={roleId} className="text-sm font-medium text-ink-200">
          Role you&apos;re aiming for
        </label>
        <input
          id={roleId}
          required
          minLength={2}
          maxLength={120}
          value={studio.targetRole}
          onChange={(e) => studio.setTargetRole(e.target.value)}
          placeholder="e.g. Frontend Intern, Lab Technician"
          className="w-full rounded-xl border border-ink-700 bg-paper p-3 text-sm text-ink-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
        />
      </div>
      <Button type="submit" disabled={studio.loading || studio.targetRole.trim().length < 2}>
        {studio.loading ? (
          <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          <Sparkles className="h-4 w-4" aria-hidden="true" />
        )}
        {studio.loading ? "Advocate is writing…" : label}
      </Button>
      {studio.error ? (
        <div className="w-full">
          <Alert>{studio.error}</Alert>
        </div>
      ) : null}
    </form>
  );
}
