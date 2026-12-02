"use client";

import { useState } from "react";
import { BellRing } from "lucide-react";
import { Button } from "@/components/ui";
import { useApiAction } from "@/lib/client/useApiAction";
import type { TelegramRequest, TelegramResponse } from "@/lib/features/agent/telegram-schemas";
import { upcomingDeadlines } from "@/lib/features/tracker/pipeline";
import type { Application } from "@/lib/features/tracker/records";

const REMINDER_WINDOW_DAYS = 14;

export interface DeadlineReminderButtonProps {
  applications: Application[];
  today: string | null;
  chatId: string;
}

/** Sends the next two weeks of deadlines to the student's linked Telegram. */
export function DeadlineReminderButton({
  applications,
  today,
  chatId,
}: DeadlineReminderButtonProps) {
  const api = useApiAction<TelegramRequest, TelegramResponse>("/api/telegram");
  const [notice, setNotice] = useState<string | null>(null);
  if (!chatId || !today) return null;

  const send = async () => {
    const items = upcomingDeadlines(applications, today, REMINDER_WINDOW_DAYS)
      .slice(0, 10)
      .map(({ app, days }) => ({ title: app.title, days }));
    const res = await api.run({ action: "remind", chatId, items });
    if (res?.kind === "remind")
      setNotice(res.sent ? "Sent to Telegram." : "Could not send. Try relinking.");
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button variant="outline" size="sm" onClick={send} disabled={api.loading}>
        <BellRing className="h-3.5 w-3.5" aria-hidden="true" />
        {api.loading ? "Sending…" : "Remind me on Telegram"}
      </Button>
      <span role="status" className="text-xs text-ink-300">
        {notice ?? api.error ?? ""}
      </span>
    </div>
  );
}
