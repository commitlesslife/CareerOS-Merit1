"use client";

import { useId, useState, type FormEvent } from "react";
import { ArrowRight } from "lucide-react";
import { Alert, Button, Card, CardContent, CardHeader, CardTitle } from "@/components/ui";
import {
  INTEREST_OPTIONS,
  OnboardingSchema,
  STAGE_OPTIONS,
  STRENGTH_OPTIONS,
  SUBJECT_OPTIONS,
  type OnboardingInput,
} from "@/lib/features/onboarding";
import { LANGUAGE_LABELS } from "@/lib/language";
import type { Language } from "@/lib/types";
import { ChipField } from "./ChipField";

const INPUT_CLASS =
  "mt-1.5 h-10 w-full rounded-xl border border-ink-700 bg-paper px-3 text-sm text-ink-100 placeholder:text-ink-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 aria-[invalid=true]:border-rose-400";

type FieldErrors = Partial<Record<keyof OnboardingInput, string>>;

export interface OnboardingFormProps {
  initial: OnboardingInput;
  onSubmit: (value: OnboardingInput) => void;
}

/** Profile form for new students. Validates with the shared zod schema. */
export function OnboardingForm({ initial, onSubmit }: OnboardingFormProps) {
  const [form, setForm] = useState<OnboardingInput>(initial);
  const [errors, setErrors] = useState<FieldErrors>({});
  const ids = {
    name: useId(),
    age: useId(),
    branch: useId(),
    college: useId(),
    city: useId(),
    state: useId(),
    goals: useId(),
    github: useId(),
  };

  const set = <K extends keyof OnboardingInput>(key: K, value: OnboardingInput[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const parsed = OnboardingSchema.safeParse(form);
    if (!parsed.success) {
      const next: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof OnboardingInput | undefined;
        if (key && !next[key]) next[key] = issue.message;
      }
      setErrors(next);
      return;
    }
    setErrors({});
    onSubmit(parsed.data);
  };

  const errorList = Object.values(errors);
  const showCollegeFields =
    form.educationLevel === "undergrad" || form.educationLevel === "graduate";

  return (
    <form onSubmit={submit} noValidate className="space-y-6">
      {errorList.length > 0 ? (
        <Alert title="Please fix these before continuing">
          <ul className="list-disc pl-4">
            {errorList.map((msg) => (
              <li key={msg}>{msg}</li>
            ))}
          </ul>
        </Alert>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>About you</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor={ids.name} className="text-sm font-medium text-ink-100">
              Your name
            </label>
            <input
              id={ids.name}
              className={INPUT_CLASS}
              value={form.name}
              maxLength={80}
              autoComplete="given-name"
              aria-invalid={Boolean(errors.name)}
              onChange={(e) => set("name", e.target.value)}
            />
          </div>
          <div>
            <label htmlFor={ids.age} className="text-sm font-medium text-ink-100">
              Age
            </label>
            <input
              id={ids.age}
              type="number"
              inputMode="numeric"
              min={10}
              max={60}
              className={INPUT_CLASS}
              value={Number.isFinite(form.age) ? form.age : ""}
              aria-invalid={Boolean(errors.age)}
              onChange={(e) => set("age", Number.parseInt(e.target.value, 10))}
            />
          </div>
          <div>
            <label htmlFor={ids.city} className="text-sm font-medium text-ink-100">
              City
            </label>
            <input
              id={ids.city}
              className={INPUT_CLASS}
              value={form.city}
              maxLength={80}
              autoComplete="address-level2"
              onChange={(e) => set("city", e.target.value)}
            />
          </div>
          <div>
            <label htmlFor={ids.state} className="text-sm font-medium text-ink-100">
              State
            </label>
            <input
              id={ids.state}
              className={INPUT_CLASS}
              value={form.state}
              maxLength={80}
              autoComplete="address-level1"
              onChange={(e) => set("state", e.target.value)}
            />
          </div>
          <fieldset className="sm:col-span-2">
            <legend className="text-sm font-medium text-ink-100">Preferred language</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {(Object.keys(LANGUAGE_LABELS) as Language[]).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  aria-pressed={form.language === lang}
                  onClick={() => set("language", lang)}
                  className={`rounded-xl border px-3.5 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 cursor-pointer ${
                    form.language === lang
                      ? "border-brand-400 bg-brand-500/20 text-brand-100"
                      : "border-ink-700 text-ink-200 hover:border-ink-500"
                  }`}
                >
                  {LANGUAGE_LABELS[lang]}
                </button>
              ))}
            </div>
          </fieldset>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Where are you right now?</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <fieldset>
            <legend className="sr-only">Education stage</legend>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {STAGE_OPTIONS.map((stage) => (
                <button
                  key={stage.value}
                  type="button"
                  aria-pressed={form.educationLevel === stage.value}
                  onClick={() => set("educationLevel", stage.value)}
                  className={`rounded-2xl border p-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 cursor-pointer ${
                    form.educationLevel === stage.value
                      ? "border-brand-400 bg-brand-500/10"
                      : "border-ink-700 hover:border-ink-500"
                  }`}
                >
                  <span className="block text-sm font-semibold text-ink-100">{stage.label}</span>
                  <span className="mt-0.5 block text-xs text-ink-400">{stage.hint}</span>
                </button>
              ))}
            </div>
          </fieldset>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor={ids.branch} className="text-sm font-medium text-ink-100">
                {showCollegeFields ? "Degree & branch" : "Board / stream"}
              </label>
              <input
                id={ids.branch}
                className={INPUT_CLASS}
                value={form.branch}
                maxLength={120}
                placeholder={
                  showCollegeFields ? "e.g. B.Tech CSE, 3rd year" : "e.g. SSC, CBSE, MPC"
                }
                onChange={(e) => set("branch", e.target.value)}
              />
            </div>
            <div>
              <label htmlFor={ids.college} className="text-sm font-medium text-ink-100">
                {showCollegeFields ? "College" : "School"}{" "}
                <span className="text-ink-400">(optional)</span>
              </label>
              <input
                id={ids.college}
                className={INPUT_CLASS}
                value={form.college}
                maxLength={160}
                onChange={(e) => set("college", e.target.value)}
              />
            </div>
            {showCollegeFields ? (
              <div>
                <label htmlFor={ids.github} className="text-sm font-medium text-ink-100">
                  GitHub username <span className="text-ink-400">(for Proof-of-Work)</span>
                </label>
                <input
                  id={ids.github}
                  className={INPUT_CLASS}
                  value={form.githubUsername}
                  maxLength={39}
                  autoComplete="off"
                  spellCheck={false}
                  aria-invalid={Boolean(errors.githubUsername)}
                  onChange={(e) => set("githubUsername", e.target.value)}
                />
              </div>
            ) : null}
          </div>
        </CardContent>
      </Card>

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
            <label htmlFor={ids.goals} className="text-sm font-medium text-ink-100">
              Dreams, goals or worries <span className="text-ink-400">(optional)</span>
            </label>
            <textarea
              id={ids.goals}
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

      <Button type="submit" size="lg">
        Save & start my Test Drive
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Button>
    </form>
  );
}
