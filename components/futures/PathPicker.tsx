"use client";

import { useId, useState } from "react";
import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui";
import { MAX_PATHS, MIN_PATHS } from "@/lib/features/futures/schemas";

export interface PathPickerProps {
  suggestions: string[];
  selected: string[];
  onChange: (paths: string[]) => void;
  disabled: boolean;
}

/** Lets the student pick 2–3 career paths from suggestions or type their own. */
export function PathPicker({ suggestions, selected, onChange, disabled }: PathPickerProps) {
  const [custom, setCustom] = useState("");
  const inputId = useId();
  const helpId = useId();
  const full = selected.length >= MAX_PATHS;
  const isSelected = (p: string) => selected.some((s) => s.toLowerCase() === p.toLowerCase());

  const toggle = (path: string) => {
    if (isSelected(path)) onChange(selected.filter((s) => s.toLowerCase() !== path.toLowerCase()));
    else if (!full) onChange([...selected, path]);
  };

  const addCustom = () => {
    const value = custom.trim().slice(0, 120);
    if (value.length < 2 || isSelected(value) || full) return;
    onChange([...selected, value]);
    setCustom("");
  };

  return (
    <div className="space-y-4">
      <fieldset>
        <legend className="text-sm font-medium text-ink-200">
          Suggested for you{" "}
          <span className="text-ink-400">
            (pick {MIN_PATHS}–{MAX_PATHS})
          </span>
        </legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {suggestions.map((path) => {
            const active = isSelected(path);
            return (
              <button
                key={path}
                type="button"
                aria-pressed={active}
                disabled={disabled || (!active && full)}
                onClick={() => toggle(path)}
                className={`rounded-full border px-3.5 py-1.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 disabled:opacity-40 cursor-pointer ${
                  active
                    ? "border-brand-400 bg-brand-500/20 text-brand-100"
                    : "border-ink-700 text-ink-200 hover:border-ink-500"
                }`}
              >
                {path}
              </button>
            );
          })}
        </div>
      </fieldset>

      <div>
        <label htmlFor={inputId} className="text-sm font-medium text-ink-200">
          Or add your own path
        </label>
        <div className="mt-2 flex gap-2">
          <input
            id={inputId}
            value={custom}
            maxLength={120}
            disabled={disabled || full}
            aria-describedby={helpId}
            onChange={(e) => setCustom(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addCustom();
              }
            }}
            placeholder="e.g. MBBS doctor, B.Des at NID, CA"
            className="h-10 flex-1 rounded-xl border border-ink-700 bg-paper px-3 text-sm text-ink-100 placeholder:text-ink-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
          />
          <Button
            variant="secondary"
            onClick={addCustom}
            disabled={disabled || full || custom.trim().length < 2}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add
          </Button>
        </div>
        <p id={helpId} className="mt-1 text-xs text-ink-400">
          {full ? `Maximum ${MAX_PATHS} paths selected.` : "Press Enter to add."}
        </p>
      </div>

      {selected.length > 0 ? (
        <ul className="flex flex-wrap gap-2" aria-label="Paths to compare">
          {selected.map((path) => (
            <li
              key={path}
              className="inline-flex items-center gap-1.5 rounded-full bg-ink-800 py-1 pl-3 pr-1 text-sm text-ink-100"
            >
              {path}
              <button
                type="button"
                onClick={() => toggle(path)}
                disabled={disabled}
                aria-label={`Remove ${path}`}
                className="rounded-full p-1 text-ink-400 hover:bg-ink-700 hover:text-ink-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
