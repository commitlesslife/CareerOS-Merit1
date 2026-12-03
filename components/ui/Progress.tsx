import * as React from "react";

export interface ProgressProps {
  value: number;
  max?: number;
  label?: string;
  /** Keep the label for screen readers only, when the caller shows its own text. */
  hideLabel?: boolean;
  className?: string;
}

export function Progress({
  value,
  max = 100,
  label,
  hideLabel = false,
  className = "",
}: ProgressProps) {
  const pct = Math.max(0, Math.min(100, Math.round((value / max) * 100)));
  return (
    <div className={`w-full ${className}`}>
      {label && !hideLabel ? (
        <div className="mb-1.5 flex items-center justify-between text-xs text-ink-300">
          <span>{label}</span>
          <span className="font-mono text-brand-300">{pct}%</span>
        </div>
      ) : null}
      <div
        role="progressbar"
        aria-label={label ?? "Progress"}
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        className="h-2 w-full overflow-hidden rounded-full bg-ink-800/90"
      >
        <div
          className="h-full rounded-full bg-gradient-to-r from-brand-500 to-brand-300 transition-[width] duration-(--duration-story) ease-route"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
