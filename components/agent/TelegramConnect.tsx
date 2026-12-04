"use client";

import { Alert } from "@/components/ui";
import { AssistantInvite, TelegramConnected, TelegramLinkFlow } from "./telegram/TelegramViews";
import {
  useTelegramConnect,
  type TelegramConfig,
  type TelegramConnection,
} from "./telegram/useTelegramConnect";

export interface TelegramConnectProps {
  chatId: string;
  onLinked: (chatId: string) => void;
  onUnlink: () => void;
}

/**
 * Links the student's Telegram so the Advocate can send weekly digests, and points to the
 * two-way Assistant bot when it is set up.
 */
export function TelegramConnect(props: TelegramConnectProps) {
  const { config, ...connect } = useTelegramConnect(props.chatId, props.onLinked);
  if (!config) return <p className="text-sm text-ink-400">Checking Telegram…</p>;
  return (
    <div className="space-y-4">
      <TelegramAlerts {...props} {...connect} config={config} />
      {config.assistantUsername ? <AssistantInvite username={config.assistantUsername} /> : null}
    </div>
  );
}

type AlertsProps = TelegramConnectProps &
  Omit<TelegramConnection, "config"> & { config: NonNullable<TelegramConfig> };

/** The alerts bot: not configured, linked, or the linking steps. */
function TelegramAlerts({
  chatId,
  onUnlink,
  config,
  code,
  notice,
  api,
  startLink,
  checkLink,
  sendTest,
}: AlertsProps) {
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
