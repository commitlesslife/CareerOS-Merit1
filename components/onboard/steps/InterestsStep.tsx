"use client";

import { useId } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui";
import { INTEREST_OPTIONS, STRENGTH_OPTIONS, SUBJECT_OPTIONS } from "@/lib/features/onboarding";
import { ChipField } from "../ChipField";
import type { StepProps } from "./AboutYouStep";

/** Step 3: interests, strengths, favourite subjects and free-text goals. */
export function InterestsStep({ form, set }: Omit<StepProps, "errors">) {
  const goalsId = useId();
  return (
    <Card>
      <CardHeader>
        <CardTitle>What makes you, you?</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <ChipField
          legend="Interests"
          hint="What do you enjoy, even when nobody asks you to?"
          options={INTEREST_OPTIONS}
          value={form.interests}
          onChange={(v) => set("interests", v)}
        />
        <ChipField
          legend="Strengths"
          hint="What do friends or teachers say you're good at?"
          options={STRENGTH_OPTIONS}
          value={form.strengths}
          onChange={(v) => set("strengths", v)}
        />
        <ChipField
          legend="Favourite subjects"
          options={SUBJECT_OPTIONS}
          value={form.favouriteSubjects}
          onChange={(v) => set("favouriteSubjects", v)}
        />
        <div>
          <label htmlFor={goalsId} className="text-sm font-medium text-ink-100">
            Dreams, goals or worries <span className="text-ink-400">(optional)</span>
          </label>
          <textarea
            id={goalsId}
            rows={3}
            maxLength={1000}
            value={form.goals}
            onChange={(e) => set("goals", e.target.value)}
            placeholder="e.g. My parents want me to do MBBS, but I love drawing…"
            className="mt-1.5 w-full rounded-xl border border-ink-700 bg-paper p-3 text-sm text-ink-100 placeholder:text-ink-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
          />
        </div>
      </CardContent>
    </Card>
  );
}
