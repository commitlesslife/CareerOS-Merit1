"use client";

import { useId, useState } from "react";
import { Plus } from "lucide-react";

export interface ChipFieldProps {
  legend: string;
  hint?: string;
  options: string[];
  value: string[];
  max?: number;
  onChange: (next: string[]) => void;
}

/** Multi-select chips with an "add your own" input. */
export function ChipField({ legend, hint, options, value, max = 10, onChange }: ChipFieldProps) {
  const [custom, setCustom] = useState("");
  const inputId = useId();
  const hintId = useId();
  const has = (v: string) => value.some((x) => x.toLowerCase() === v.toLowerCase());
  const all = [
    ...options,
    ...value.filter((v) => !options.some((o) => o.toLowerCase() === v.toLowerCase())),
  ];
  const full = value.length >= max;

  const toggle = (item: string) => {
    if (has(item)) onChange(value.filter((v) => v.toLowerCase() !== item.toLowerCase()));
    else if (!full) onChange([...value, item]);
  };

  const addCustom = () => {
    const v = custom.trim().slice(0, 60);
    if (v && !has(v) && !full) onChange([...value, v]);
    setCustom("");
  };

  return (
    <fieldset aria-describedby={hint ? hintId : undefined}>
      <legend className="text-sm font-medium text-ink-100">{legend}</legend>
      {hint ? (
        <p id={hintId} className="mt-0.5 text-xs text-ink-400">
          {hint}
        </p>
      ) : null}
      <div className="mt-2 flex flex-wrap gap-2">
        {all.map((item) => {
          const active = has(item);
          return (
            <button
              key={item}
              type="button"
              aria-pressed={active}
              disabled={!active && full}
              onClick={() => toggle(item)}
              className={`rounded-full border px-3 py-1.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 disabled:opacity-40 cursor-pointer ${
                active
                  ? "border-brand-400 bg-brand-500/20 text-brand-100"
                  : "border-ink-700 text-ink-200 hover:border-ink-500"
              }`}
            >
              {item}
            </button>
          );
        })}
      </div>
      <div className="mt-2 flex max-w-sm gap-2">
        <label htmlFor={inputId} className="sr-only">
          Add your own to {legend}
        </label>
        <input
          id={inputId}
          value={custom}
          maxLength={60}
          disabled={full}
          onChange={(e) => setCustom(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addCustom();
            }
          }}
          placeholder="Add your own…"
          className="h-9 flex-1 rounded-xl border border-ink-700 bg-paper px-3 text-sm text-ink-100 placeholder:text-ink-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
        />
        <button
          type="button"
          onClick={addCustom}
          disabled={full || !custom.trim()}
          aria-label={`Add to ${legend}`}
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-ink-700 text-ink-200 hover:border-brand-500/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 disabled:opacity-40 cursor-pointer"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </fieldset>
  );
}
