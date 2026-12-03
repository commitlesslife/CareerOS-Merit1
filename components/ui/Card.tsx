import * as React from "react";

export function Card({ className = "", children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`rounded-2xl border border-ink-800 bg-surface shadow-[0_1px_0_rgba(28,26,23,0.04),0_8px_24px_-12px_rgba(28,26,23,0.18)] ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({
  className = "",
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={`flex flex-col gap-1.5 p-5 sm:p-6 ${className}`} {...props}>
      {children}
    </div>
  );
}

/**
 * Card heading. Cards are the sections of a page, so their titles sit one level under the
 * page's h1. Accepts a ref so a flow can move focus to it.
 */
export function CardTitle({ className = "", children, ...props }: React.ComponentProps<"h2">) {
  return (
    <h2
      className={`font-display text-lg font-semibold tracking-tight text-ink-100 ${className}`}
      {...props}
    >
      {children}
    </h2>
  );
}

export function CardDescription({
  className = "",
  children,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p className={`text-sm text-ink-400 leading-relaxed ${className}`} {...props}>
      {children}
    </p>
  );
}

export function CardContent({
  className = "",
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={`px-5 pb-5 sm:px-6 sm:pb-6 ${className}`} {...props}>
      {children}
    </div>
  );
}
