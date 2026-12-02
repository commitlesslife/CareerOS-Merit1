"use client";

import { Alert } from "@/components/ui";
import { TelegramConnected, TelegramLinkFlow } from "./telegram/TelegramViews";
import { useTelegramConnect } from "./telegram/useTelegramConnect";

export interface TelegramConnectProps {
  chatId: string;
  onLinked: (chatId: string) => void;
  onUnlink: () => void;
}

/** Links the student's Telegram so the Advocate can send weekly digests. */
export function TelegramConnect({ chatId, onLinked, onUnlink }: TelegramConnectProps) {
  const { config, code, notice, api, startLink, checkLink, sendTest } = useTelegramConnect(
    chatId,
    onLinked
  );

  if (!config) return <p className="text-sm text-ink-400">Checking Telegram…</p>;
  if (!config.enabled || !config.botUsername) {
    return (
      <Alert variant="info">
        Telegram alerts are not configured on this server yet. Weekly digests still appear here in
        the app.
      </Alert>
    );
  }

  if (chatId) {
    return (
      <TelegramConnected
        busy={api.loading}
        notice={notice}
        error={api.error}
        onSendTest={sendTest}
        onUnlink={onUnlink}
      />
    );
  }

  return (
    <TelegramLinkFlow
      botUsername={config.botUsername}
      code={code}
      busy={api.loading}
      notice={notice}
      error={api.error}
      onStart={startLink}
      onCheck={checkLink}
    />
  );
}
