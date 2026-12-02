import * as React from "react";
import { AlertTriangle, Info } from "lucide-react";

export interface AlertProps {
  variant?: "error" | "info";
  title?: string;
  children: React.ReactNode;
  className?: string;
}

/** Inline status message. Errors use role="alert" so screen readers announce them. */
export function Alert({ variant = "error", title, children, className = "" }: AlertProps) {
  const isError = variant === "error";
  const Icon = isError ? AlertTriangle : Info;
  return (
    <div
      role={isError ? "alert" : "status"}
      className={`flex gap-3 rounded-xl border p-3.5 text-sm ${
        isError
          ? "border-rose-500/40 bg-rose-500/10 text-rose-200"
          : "border-sky-500/30 bg-sky-500/10 text-sky-100"
      } ${className}`}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <div>
        {title ? <p className="font-semibold">{title}</p> : null}
        <div className={title ? "mt-0.5" : ""}>{children}</div>
      </div>
    </div>
  );
}
