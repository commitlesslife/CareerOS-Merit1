"use client";

import { BellRing, MessageCircle, Send } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { Alert, Badge, Button } from "@/components/ui";

interface ActionFeedback {
  notice: string | null;
  error: string | null;
}

/** Status line and API error under the Telegram controls. */
function Feedback({ notice, error, tone }: ActionFeedback & { tone: string }) {
  return (
    <>
      {notice ? (
        <p role="status" className={`text-xs ${tone}`}>
          {notice}
        </p>
      ) : null}
      {error ? <Alert>{error}</Alert> : null}
    </>
  );
}

interface TelegramConnectedProps extends ActionFeedback {
  busy: boolean;
  onSendTest: () => void;
  onUnlink: () => void;
}

/** Linked state: confirmation badge, a test alert and a disconnect button. */
export function TelegramConnected({
  busy,
  notice,
  error,
  onSendTest,
  onUnlink,
}: TelegramConnectedProps) {
  return (
    <div className="space-y-3">
      <Badge variant="emerald">
        <BellRing className="h-3 w-3" aria-hidden="true" />
        Telegram connected
      </Badge>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="secondary" onClick={onSendTest} disabled={busy}>
          <Send className="h-3.5 w-3.5" aria-hidden="true" />
          Send test alert
        </Button>
        <Button size="sm" variant="ghost" onClick={onUnlink}>
          Disconnect
        </Button>
      </div>
      <Feedback notice={notice} error={error} tone="text-ink-300" />
    </div>
  );
}

interface TelegramLinkStepsProps {
  botUsername: string;
  deepLink: string;
  busy: boolean;
  onCheck: () => void;
}

/** The two linking steps: open (or scan) the bot link, then confirm. */
export function TelegramLinkSteps({
  botUsername,
  deepLink,
  busy,
  onCheck,
}: TelegramLinkStepsProps) {
  return (
    <ol className="list-decimal space-y-2 pl-5 text-sm text-ink-200">
      <li>
        <a
          href={deepLink}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-brand-300 underline hover:text-brand-200"
        >
          Open @{botUsername} in Telegram
          <span className="sr-only"> (opens in new tab)</span>
        </a>{" "}
        and tap <strong>Start</strong>.
        <figure className="mt-3 flex items-center gap-4">
          <QRCodeSVG
            value={deepLink}
            size={168}
            level="M"
            marginSize={2}
            bgColor="#ffffff"
            fgColor="#141a1f"
            title={`QR code that opens @${botUsername} in Telegram`}
            className="shrink-0 rounded-xl ring-1 ring-ink-800"
          />
          <figcaption className="text-xs text-ink-300">
            Or scan with any phone camera — it opens the bot with your link code. This page connects
            by itself once you tap Start.
          </figcaption>
        </figure>
      </li>
      <li>
        <Button size="sm" variant="secondary" onClick={onCheck} disabled={busy}>
          {busy ? "Checking…" : "I've tapped Start"}
        </Button>
      </li>
    </ol>
  );
}

interface TelegramLinkFlowProps extends ActionFeedback {
  botUsername: string;
  code: string | null;
  busy: boolean;
  onStart: () => void;
  onCheck: () => void;
}

/** Not-yet-linked state: a connect button that turns into the linking steps. */
export function TelegramLinkFlow({
  botUsername,
  code,
  busy,
  notice,
  error,
  onStart,
  onCheck,
}: TelegramLinkFlowProps) {
  const deepLink = code ? `https://t.me/${botUsername}?start=${code}` : null;
  return (
    <div className="space-y-3">
      <p className="text-sm text-ink-300">
        Get the weekly digest and approval reminders on your phone. You still approve everything in
        the app.
      </p>
      {deepLink ? (
        <TelegramLinkSteps
          botUsername={botUsername}
          deepLink={deepLink}
          busy={busy}
          onCheck={onCheck}
        />
      ) : (
        <Button size="sm" onClick={onStart}>
          <BellRing className="h-3.5 w-3.5" aria-hidden="true" />
          Connect Telegram
        </Button>
      )}
      <Feedback notice={notice} error={error} tone="text-amber-200" />
    </div>
  );
}

/** A link to the two-way CareerOS Assistant bot, for quick questions from a phone. */
export function AssistantInvite({ username }: { username: string }) {
  return (
    <p className="flex items-start gap-2 text-sm text-ink-300">
      <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-brand-300" aria-hidden="true" />
      <span>
        Quick question on the go?{" "}
        <a
          href={`https://t.me/${username}`}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-brand-300 underline hover:text-brand-200"
        >
          Chat with @{username}
          <span className="sr-only"> (opens in new tab)</span>
        </a>{" "}
        on Telegram: try /hackathons, or ask anything.
      </span>
    </p>
  );
}
