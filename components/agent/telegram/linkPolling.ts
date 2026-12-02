import { postJson } from "@/lib/client/http";
import type { TelegramResponse } from "@/lib/features/agent/telegram-schemas";

/** How often, and for how long, we quietly check whether the /start message has arrived. */
export const LINK_POLL_MS = 4_000;
export const LINK_POLL_MAX_TRIES = 45;

/**
 * Polls the link endpoint until the bot has seen `/start <code>`, then calls
 * `onFound` once. Gives up after LINK_POLL_MAX_TRIES. Returns a cleanup that
 * stops polling and aborts any request in flight.
 */
export function startLinkPolling(code: string, onFound: (chatId: string) => void): () => void {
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
          onFound(res.chatId);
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
}
