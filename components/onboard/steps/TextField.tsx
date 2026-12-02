"use client";

import { useId, type InputHTMLAttributes, type ReactNode } from "react";

const INPUT_CLASS =
  "mt-1.5 h-10 w-full rounded-xl border border-ink-700 bg-paper px-3 text-sm text-ink-100 placeholder:text-ink-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 aria-[invalid=true]:border-rose-400";

export interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "id"> {
  label: ReactNode;
}

/** Labelled single-line input in the onboarding style. */
export function TextField({ label, ...input }: TextFieldProps) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium text-ink-100">
        {label}
      </label>
      <input id={id} className={INPUT_CLASS} {...input} />
    </div>
  );
}
