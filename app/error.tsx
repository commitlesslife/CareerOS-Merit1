"use client";

import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main
      id="main-content"
      className="min-h-screen bg-paper text-ink-100 flex items-center justify-center p-6"
    >
      <div className="max-w-md w-full rounded-2xl border border-ink-800 bg-surface p-6 text-center space-y-4">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-rose-500/30 bg-rose-500/10 text-rose-300">
          <AlertTriangle className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="text-xl font-semibold text-ink-50">Something went wrong</h1>
        <p className="text-sm text-ink-300">
          CareerOS hit an unexpected snag. Your local student profile has not been lost.
        </p>
        <Button onClick={reset}>
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          <span>Retry</span>
        </Button>
      </div>
    </main>
  );
}
