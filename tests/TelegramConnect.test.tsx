// @vitest-environment jsdom
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { TelegramConnect } from "@/components/agent/TelegramConnect";

type Body = { action: string; code?: string };

/** Fake /api/telegram: configured bot; the /start message arrives after `linkAfter` link checks. */
function stubTelegramApi(linkAfter: number, assistantUsername: string | null = null) {
  let linkChecks = 0;
  const fetchMock = vi.fn(async (_url: string, init: RequestInit) => {
    const body = JSON.parse(String(init.body)) as Body;
    const json =
      body.action === "config"
        ? {
            ok: true,
            kind: "config",
            enabled: true,
            botUsername: "careeros_test_bot",
            assistantUsername,
          }
        : { ok: true, kind: "link", chatId: ++linkChecks >= linkAfter ? "424242" : null };
    return new Response(JSON.stringify(json), { status: 200 });
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

/** Flushes resolved fetch promises and the React updates they trigger. */
const flush = () => act(async () => {});

describe("TelegramConnect", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("shows a scannable QR code that encodes the same deep link as the button", async () => {
    stubTelegramApi(Infinity);
    render(<TelegramConnect chatId="" onLinked={vi.fn()} onUnlink={vi.fn()} />);
    await flush();

    fireEvent.click(screen.getByRole("button", { name: /Connect Telegram/ }));

    const link = screen.getByRole("link", { name: /Open @careeros_test_bot/ });
    expect(link.getAttribute("href")).toMatch(
      /^https:\/\/t\.me\/careeros_test_bot\?start=[a-f0-9]{12}$/
    );
    expect(screen.getByTitle(/QR code that opens @careeros_test_bot/)).toBeInTheDocument();
  });

  it("connects by itself once the phone sends /start, without pressing the button", async () => {
    const fetchMock = stubTelegramApi(2);
    const onLinked = vi.fn();
    render(<TelegramConnect chatId="" onLinked={onLinked} onUnlink={vi.fn()} />);
    await flush();
    fireEvent.click(screen.getByRole("button", { name: /Connect Telegram/ }));

    await act(async () => {
      await vi.advanceTimersByTimeAsync(4_000);
    });
    expect(onLinked).not.toHaveBeenCalled();

    await act(async () => {
      await vi.advanceTimersByTimeAsync(4_000);
    });
    expect(onLinked).toHaveBeenCalledWith("424242");

    // Polling stops after a successful link.
    const callsAfterLink = fetchMock.mock.calls.length;
    await act(async () => {
      await vi.advanceTimersByTimeAsync(20_000);
    });
    expect(fetchMock.mock.calls.length).toBe(callsAfterLink);
  });

  it("gives up polling after the time limit", async () => {
    const fetchMock = stubTelegramApi(Infinity);
    render(<TelegramConnect chatId="" onLinked={vi.fn()} onUnlink={vi.fn()} />);
    await flush();
    fireEvent.click(screen.getByRole("button", { name: /Connect Telegram/ }));

    await act(async () => {
      await vi.advanceTimersByTimeAsync(10 * 60_000);
    });
    // 1 config call + at most 45 link checks.
    expect(fetchMock.mock.calls.length).toBeLessThanOrEqual(46);
  });

  it("links to the Assistant bot for questions when it is set up, and not otherwise", async () => {
    stubTelegramApi(Infinity, "careeros_assistant_bot");
    const { unmount } = render(<TelegramConnect chatId="" onLinked={vi.fn()} onUnlink={vi.fn()} />);
    await flush();
    const link = screen.getByRole("link", { name: /Chat with @careeros_assistant_bot/ });
    expect(link.getAttribute("href")).toBe("https://t.me/careeros_assistant_bot");
    unmount();

    stubTelegramApi(Infinity);
    render(<TelegramConnect chatId="" onLinked={vi.fn()} onUnlink={vi.fn()} />);
    await flush();
    expect(screen.queryByRole("link", { name: /Chat with @/ })).toBeNull();
  });
});
