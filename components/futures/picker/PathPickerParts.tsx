"use client";

import { useId } from "react";
import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui";
import { MAX_PATHS, MIN_PATHS } from "@/lib/features/futures/schemas";

interface SuggestedPathsProps {
  suggestions: string[];
  isSelected: (path: string) => boolean;
  full: boolean;
  disabled: boolean;
  onToggle: (path: string) => void;
}

/** Toggle chips for the suggested paths; unselected chips lock once the picker is full. */
export function SuggestedPaths({
  suggestions,
  isSelected,
  full,
  disabled,
  onToggle,
}: SuggestedPathsProps) {
  return (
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
              onClick={() => onToggle(path)}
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
  );
}

interface CustomPathInputProps {
  value: string;
  onValueChange: (value: string) => void;
  onAdd: () => void;
  full: boolean;
  disabled: boolean;
}

/** Free-text input (Enter or "Add") for a path that isn't in the suggestions. */
export function CustomPathInput({
  value,
  onValueChange,
  onAdd,
  full,
  disabled,
}: CustomPathInputProps) {
  const inputId = useId();
  const helpId = useId();
  return (
    <div>
      <label htmlFor={inputId} className="text-sm font-medium text-ink-200">
        Or add your own path
      </label>
      <div className="mt-2 flex gap-2">
        <input
          id={inputId}
          value={value}
          maxLength={120}
          disabled={disabled || full}
          aria-describedby={helpId}
          onChange={(e) => onValueChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              onAdd();
            }
          }}
          placeholder="e.g. MBBS doctor, B.Des at NID, CA"
          className="h-10 flex-1 rounded-xl border border-ink-700 bg-paper px-3 text-sm text-ink-100 placeholder:text-ink-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
        />
        <Button
          variant="secondary"
          onClick={onAdd}
          disabled={disabled || full || value.trim().length < 2}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add
        </Button>
      </div>
      <p id={helpId} className="mt-1 text-xs text-ink-400">
        {full ? `Maximum ${MAX_PATHS} paths selected.` : "Press Enter to add."}
      </p>
    </div>
  );
}

interface SelectedPathsProps {
  selected: string[];
  disabled: boolean;
  onRemove: (path: string) => void;
}

/** The paths queued for comparison, each with a remove button. */
export function SelectedPaths({ selected, disabled, onRemove }: SelectedPathsProps) {
  if (selected.length === 0) return null;
  return (
    <ul className="flex flex-wrap gap-2" aria-label="Paths to compare">
      {selected.map((path) => (
        <li
          key={path}
          className="inline-flex items-center gap-1.5 rounded-full bg-ink-800 py-1 pl-3 pr-1 text-sm text-ink-100"
        >
          {path}
          <button
            type="button"
            onClick={() => onRemove(path)}
            disabled={disabled}
            aria-label={`Remove ${path}`}
            className="rounded-full p-1 text-ink-400 hover:bg-ink-700 hover:text-ink-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </li>
      ))}
    </ul>
  );
}
