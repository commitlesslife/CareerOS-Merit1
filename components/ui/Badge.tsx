import * as React from "react";

type BadgeVariant = "default" | "teal" | "amber" | "rose" | "emerald" | "outline";

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  default: "bg-ink-800/90 text-ink-200 border-ink-700/70",
  teal: "bg-brand-500/15 text-brand-300 border-brand-500/30",
  amber: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  rose: "bg-rose-500/15 text-rose-300 border-rose-500/30",
  emerald: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  outline: "bg-transparent text-ink-300 border-ink-700",
};

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

export function Badge({ variant = "default", className = "", children, ...props }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${VARIANT_CLASSES[variant]} ${className}`}
      {...props}
    >
      {children}
    </span>
  );
}
