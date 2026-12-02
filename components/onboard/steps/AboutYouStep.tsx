"use client";

import { useId } from "react";
import { CITY_SUGGESTIONS, INDIAN_STATES } from "@/lib/features/onboarding-catalog";
import { LANGUAGE_LABELS } from "@/lib/language";
import type { Language } from "@/lib/types";
import { SelectField } from "./SelectField";
import { TextField } from "./TextField";
import type { OnboardingFormState } from "./useOnboardingForm";

const LANGUAGES = Object.keys(LANGUAGE_LABELS) as Language[];

interface LanguagePickerProps {
  value: Language;
  onChange: (lang: Language) => void;
}

/** Pressed-state buttons for the student's preferred language. */
function LanguagePicker({ value, onChange }: LanguagePickerProps) {
  return (
    <fieldset className="sm:col-span-2">
      <legend className="text-sm font-medium text-ink-100">Preferred language</legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {LANGUAGES.map((lang) => (
          <button
            key={lang}
            type="button"
            aria-pressed={value === lang}
            onClick={() => onChange(lang)}
            className={`rounded-xl border px-3.5 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 cursor-pointer ${
              value === lang
                ? "border-brand-400 bg-brand-500/20 text-brand-100"
                : "border-ink-700 text-ink-200 hover:border-ink-500"
            }`}
          >
            {LANGUAGE_LABELS[lang]}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

/** City input with suggestions for the chosen state; any city can still be typed. */
function CityField({ wizard }: { wizard: OnboardingFormState }) {
  const listId = useId();
  const suggestions = CITY_SUGGESTIONS[wizard.form.state] ?? [];
  return (
    <div>
      <TextField
        label="City or town"
        value={wizard.form.city}
        maxLength={80}
        list={listId}
        autoComplete="address-level2"
        onChange={(e) => wizard.set("city", e.target.value)}
      />
      <datalist id={listId}>
        {suggestions.map((c) => (
          <option key={c} value={c} />
        ))}
      </datalist>
    </div>
  );
}

/** Step 1: name, age, where they live and the language they prefer. */
export function AboutYouStep({ wizard }: { wizard: OnboardingFormState }) {
  const { form, errors, set } = wizard;
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <TextField
        label="Your name"
        value={form.name}
        maxLength={80}
        autoComplete="given-name"
        aria-invalid={Boolean(errors.name)}
        onChange={(e) => set("name", e.target.value)}
      />
      <TextField
        label="Age"
        type="number"
        inputMode="numeric"
        min={10}
        max={60}
        value={Number.isFinite(form.age) ? form.age : ""}
        aria-invalid={Boolean(errors.age)}
        onChange={(e) => set("age", Number.parseInt(e.target.value, 10))}
      />
      <SelectField
        label="State"
        value={form.state}
        options={INDIAN_STATES}
        onChange={(v) => set("state", v)}
      />
      <CityField wizard={wizard} />
      <LanguagePicker value={form.language} onChange={(lang) => set("language", lang)} />
    </div>
  );
}
