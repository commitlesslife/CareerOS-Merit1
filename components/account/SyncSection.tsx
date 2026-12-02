"use client";

import { CloudCheck, History } from "lucide-react";
import { Button } from "@/components/ui";
import type { AccountState } from "./AccountProvider";

const TIME = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" });

function formatTime(iso: string | null): string {
  return iso ? TIME.format(new Date(iso)) : "";
}

/** Cloud sync status, and the restore-or-keep choice when a saved journey already exists. */
export function SyncSection({ sync }: { sync: AccountState["sync"] }) {
  if (sync.state === "choose") {
    return (
      <div role="alert" className="space-y-3 rounded-xl border border-marigold-400/50 p-4">
        <p className="flex items-center gap-2 text-sm text-ink-100">
          <History className="h-4 w-4 text-marigold-500" aria-hidden="true" />
          You have a journey saved on {formatTime(sync.cloudSavedAt)}. Which one should we keep?
        </p>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" onClick={sync.restore}>
            Restore my saved journey
          </Button>
          <Button size="sm" variant="outline" onClick={sync.keepThisDevice}>
            Keep this device&apos;s journey
          </Button>
        </div>
      </div>
    );
  }
  return (
    <p role="status" className="flex items-center gap-2 text-sm text-ink-300">
      <CloudCheck className="h-4 w-4 text-brand-400" aria-hidden="true" />
      {sync.savedAt
        ? `Your journey is saved to your account (last saved ${formatTime(sync.savedAt)}).`
        : "Your journey saves to your account automatically as you go."}
    </p>
  );
}
