"use client";

import { useId, type ReactNode } from "react";

const SELECT_CLASS =
  "mt-1.5 h-10 w-full cursor-pointer rounded-xl border border-ink-700 bg-paper px-3 text-sm text-ink-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 aria-[invalid=true]:border-rose-400";

export interface SelectFieldProps {
  label: ReactNode;
  value: string;
  options: readonly string[];
  onChange: (value: string) => void;
  placeholder?: string;
  invalid?: boolean;
}

/** Labelled pick-list in the onboarding style, so students choose instead of typing. */
export function SelectField({
  label,
  value,
  options,
  onChange,
  placeholder = "Choose…",
  invalid = false,
}: SelectFieldProps) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium text-ink-100">
        {label}
      </label>
      <select
        id={id}
        value={value}
        aria-invalid={invalid}
        onChange={(e) => onChange(e.target.value)}
        className={SELECT_CLASS}
      >
        <option value="">{placeholder}</option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </div>
  );
}
