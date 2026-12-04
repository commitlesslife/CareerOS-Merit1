"use client";

import { useEffect, useEffectEvent, useState } from "react";
import { postJson } from "@/lib/client/http";
import { useApiAction } from "@/lib/client/useApiAction";
import {
  createLinkCode,
  type TelegramRequest,
  type TelegramResponse,
} from "@/lib/features/agent/telegram-schemas";
import { startLinkPolling } from "./linkPolling";

export type TelegramConfig = {
  enabled: boolean;
  botUsername: string | null;
  assistantUsername: string | null;
} | null;

const NOT_FOUND_NOTICE =
  "We couldn't find your /start message yet. Tap Start in Telegram, then try again.";

/** Whether this server has a Telegram bot configured (null while checking). */
function useTelegramConfig(): TelegramConfig {
  const [config, setConfig] = useState<TelegramConfig>(null);
  useEffect(() => {
    const controller = new AbortController();
    postJson<TelegramResponse>("/api/telegram", { action: "config" }, controller.signal)
      .then((res) => {
        if (res.kind === "config") {
          const { enabled, botUsername, assistantUsername } = res;
          setConfig({ enabled, botUsername, assistantUsername });
        }
      })
      .catch(() => setConfig({ enabled: false, botUsername: null, assistantUsername: null }));
    return () => controller.abort();
  }, []);
  return config;
}

/**
 * While a link code is showing, watch for the /start message so scanning the
 * QR on a phone connects without touching the laptop.
 */
function useLinkPolling(code: string | null, chatId: string, onFound: (chatId: string) => void) {
  const handleFound = useEffectEvent(onFound);
  useEffect(() => {
    if (!code || chatId) return;
    return startLinkPolling(code, (linkedChatId) => handleFound(linkedChatId));
  }, [code, chatId]);
}

/** Telegram linking state: server config, the pending link code, notices and actions. */
export function useTelegramConnect(chatId: string, onLinked: (chatId: string) => void) {
  const config = useTelegramConfig();
  const [code, setCode] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const api = useApiAction<TelegramRequest, TelegramResponse>("/api/telegram");

  const finishLink = (linkedChatId: string) => {
    setCode(null);
    setNotice(null);
    onLinked(linkedChatId);
  };
  useLinkPolling(code, chatId, finishLink);

  const startLink = () => setCode(createLinkCode());

  const checkLink = async () => {
    if (!code) return;
    const res = await api.run({ action: "link", code });
    if (res?.kind !== "link") return;
    if (res.chatId) finishLink(res.chatId);
    else setNotice(NOT_FOUND_NOTICE);
  };

  const sendTest = async () => {
    const res = await api.run({ action: "test", chatId });
    if (res?.kind === "test")
      setNotice(
        res.sent ? "Test message sent — check Telegram." : "Could not send. Try relinking."
      );
  };

  return { config, code, notice, api, startLink, checkLink, sendTest };
}

export type TelegramConnection = ReturnType<typeof useTelegramConnect>;
