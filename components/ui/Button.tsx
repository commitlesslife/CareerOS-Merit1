import * as React from "react";

export type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-brand-500 text-ink-950 font-semibold shadow-lg shadow-brand-500/20 hover:bg-brand-400 active:bg-brand-600 focus-visible:ring-brand-400",
  secondary:
    "bg-surface text-ink-100 border border-ink-700/70 hover:bg-ink-800/80 active:bg-ink-800 focus-visible:ring-brand-400",
  outline:
    "bg-transparent text-ink-200 border border-ink-700 hover:border-brand-500/60 hover:text-brand-300 active:bg-ink-800/60 focus-visible:ring-brand-400",
  ghost:
    "bg-transparent text-ink-300 hover:bg-ink-800/60 hover:text-ink-100 active:bg-ink-800 focus-visible:ring-brand-400",
  danger:
    "bg-rose-500/15 text-rose-300 border border-rose-500/30 hover:bg-rose-500/25 active:bg-rose-500/30 focus-visible:ring-rose-400",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "h-8 px-3 text-xs rounded-xl gap-1.5",
  md: "h-10 px-4 text-sm rounded-xl gap-2",
  lg: "h-12 px-6 text-base rounded-2xl gap-2.5",
};

/** Shared class list so links can look like buttons without nesting interactive elements. */
export function buttonClassName(
  variant: ButtonVariant = "primary",
  size: ButtonSize = "md",
  className = ""
): string {
  return `inline-flex items-center justify-center transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-paper active:scale-[0.98] disabled:pointer-events-none disabled:opacity-45 cursor-pointer ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`;
}

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  type = "button",
  disabled,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={buttonClassName(variant, size, className)}
      {...props}
    >
      {children}
    </button>
  );
}
