import * as React from "react";

export function Skeleton({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`animate-pulse rounded-xl bg-ink-800/70 ${className}`} />
  );
}
