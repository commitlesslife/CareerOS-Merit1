"use client";

import { useEffect, useEffectEvent, useState } from "react";
import { BellRing, Send } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { Alert, Badge, Button } from "@/components/ui";
import { postJson } from "@/lib/client/http";
import { useApiAction } from "@/lib/client/useApiAction";
import {
  createLinkCode,
  type TelegramRequest,
  type TelegramResponse,
} from "@/lib/features/agent/telegram-schemas";

export interface TelegramConnectProps {
  chatId: string;
  onLinked: (chatId: string) => void;
  onUnlink: () => void;
}

type Config = { enabled: boolean; botUsername: string | null } | null;

/** How often, and for how long, we quietly check whether the /start message has arrived. */
const LINK_POLL_MS = 4_000;
const LINK_POLL_MAX_TRIES = 45;

/** Links the student's Telegram so the Advocate can send weekly digests. */
export function TelegramConnect({ chatId, onLinked, onUnlink }: TelegramConnectProps) {
  const [config, setConfig] = useState<Config>(null);
  const [code, setCode] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const api = useApiAction<TelegramRequest, TelegramResponse>("/api/telegram");

  useEffect(() => {
    const controller = new AbortController();
    postJson<TelegramResponse>("/api/telegram", { action: "config" }, controller.signal)
      .then((res) => {
        if (res.kind === "config")
          setConfig({ enabled: res.enabled, botUsername: res.botUsername });
      })
      .catch(() => setConfig({ enabled: false, botUsername: null }));
    return () => controller.abort();
  }, []);

  const handleLinked = useEffectEvent((linkedChatId: string) => {
    setCode(null);
    setNotice(null);
    onLinked(linkedChatId);
  });

  // While a link code is showing, watch for the /start message so scanning the
  // QR on a phone connects without touching the laptop.
  useEffect(() => {
    if (!code || chatId) return;
    const controller = new AbortController();
    let tries = 0;
    const timer = window.setInterval(() => {
      if (++tries > LINK_POLL_MAX_TRIES) {
        window.clearInterval(timer);
        return;
      }
      postJson<TelegramResponse>("/api/telegram", { action: "link", code }, controller.signal)
        .then((res) => {
          if (res.kind === "link" && res.chatId) {
            window.clearInterval(timer);
            handleLinked(res.chatId);
          }
        })
        .catch(() => {
          // Silent: the manual "I've tapped Start" button still works.
        });
    }, LINK_POLL_MS);
    return () => {
      window.clearInterval(timer);
      controller.abort();
    };
  }, [code, chatId]);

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
    const sendTest = async () => {
      const res = await api.run({ action: "test", chatId });
      if (res?.kind === "test")
        setNotice(
          res.sent ? "Test message sent — check Telegram." : "Could not send. Try relinking."
        );
    };
    return (
      <div className="space-y-3">
        <Badge variant="emerald">
          <BellRing className="h-3 w-3" aria-hidden="true" />
          Telegram connected
        </Badge>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="secondary" onClick={sendTest} disabled={api.loading}>
            <Send className="h-3.5 w-3.5" aria-hidden="true" />
            Send test alert
          </Button>
          <Button size="sm" variant="ghost" onClick={onUnlink}>
            Disconnect
          </Button>
        </div>
        {notice ? (
          <p role="status" className="text-xs text-ink-300">
            {notice}
          </p>
        ) : null}
        {api.error ? <Alert>{api.error}</Alert> : null}
      </div>
    );
  }

  const deepLink = code ? `https://t.me/${config.botUsername}?start=${code}` : null;

  const checkLink = async () => {
    if (!code) return;
    const res = await api.run({ action: "link", code });
    if (res?.kind !== "link") return;
    if (res.chatId) {
      onLinked(res.chatId);
      setCode(null);
      setNotice(null);
    } else {
      setNotice("We couldn't find your /start message yet. Tap Start in Telegram, then try again.");
    }
  };

  return (
    <div className="space-y-3">
      <p className="text-sm text-ink-300">
        Get the weekly digest and approval reminders on your phone. You still approve everything in
        the app.
      </p>
      {!deepLink ? (
        <Button size="sm" onClick={() => setCode(createLinkCode())}>
          <BellRing className="h-3.5 w-3.5" aria-hidden="true" />
          Connect Telegram
        </Button>
      ) : (
        <ol className="list-decimal space-y-2 pl-5 text-sm text-ink-200">
          <li>
            <a
              href={deepLink}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-brand-300 underline hover:text-brand-200"
            >
              Open @{config.botUsername} in Telegram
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
                title={`QR code that opens @${config.botUsername} in Telegram`}
                className="shrink-0 rounded-xl ring-1 ring-ink-800"
              />
              <figcaption className="text-xs text-ink-300">
                Or scan with any phone camera — it opens the bot with your link code. This page
                connects by itself once you tap Start.
              </figcaption>
            </figure>
          </li>
          <li>
            <Button size="sm" variant="secondary" onClick={checkLink} disabled={api.loading}>
              {api.loading ? "Checking…" : "I've tapped Start"}
            </Button>
          </li>
        </ol>
      )}
      {notice ? (
        <p role="status" className="text-xs text-amber-200">
          {notice}
        </p>
      ) : null}
      {api.error ? <Alert>{api.error}</Alert> : null}
    </div>
  );
}
