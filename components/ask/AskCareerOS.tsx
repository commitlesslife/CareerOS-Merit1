"use client";

import { useId, useRef, useState, type KeyboardEvent, type RefObject } from "react";
import { usePathname } from "next/navigation";
import { MessageCircle, X } from "lucide-react";
import { AgentChat } from "@/components/agent/AgentChat";
import { showsAskCareerOS } from "@/lib/journey";
import { SPEECH_LANG } from "@/lib/language";
import { useProfile } from "@/lib/store";

/** Opens and closes the panel, moving focus into the chat on open and back to the button on close. */
function usePanel(
  buttonRef: RefObject<HTMLButtonElement | null>,
  panelRef: RefObject<HTMLElement | null>
) {
  const [open, setOpen] = useState(false);

  const close = () => {
    setOpen(false);
    buttonRef.current?.focus();
  };
  const toggle = () => {
    if (open) return close();
    setOpen(true);
    requestAnimationFrame(() => panelRef.current?.querySelector("input")?.focus());
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Escape") close();
  };
  return { open, toggle, close, onKeyDown };
}

/**
 * Floating "Ask CareerOS" button on workspace pages. It opens the same Career Agent
 * chat as Agent HQ; the panel stays mounted so a conversation survives page changes.
 */
export function AskCareerOS() {
  const pathname = usePathname();
  const { profile, setProfile } = useProfile();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const panel = usePanel(buttonRef, panelRef);
  const panelId = useId();
  const titleId = useId();
  if (!showsAskCareerOS(pathname)) return null;

  return (
    <div className="fixed right-4 bottom-24 z-40 flex flex-col items-end gap-3 lg:right-8 lg:bottom-8">
      <section
        ref={panelRef}
        id={panelId}
        aria-labelledby={titleId}
        hidden={!panel.open}
        onKeyDown={panel.onKeyDown}
        className="animate-panel-in max-h-[70vh] w-[min(26rem,calc(100vw-2rem))] origin-bottom-right overflow-y-auto rounded-2xl border border-ink-700 bg-paper p-4 shadow-2xl"
      >
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 id={titleId} className="font-display text-lg text-ink-50">
            Ask CareerOS
          </h2>
          <button
            type="button"
            aria-label="Close Ask CareerOS"
            onClick={panel.close}
            className="cursor-pointer rounded-lg p-1 text-ink-300 hover:text-ink-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <AgentChat
          profile={profile}
          speechLang={SPEECH_LANG[profile.language]}
          onProfileUpdate={setProfile}
        />
      </section>
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={panel.open}
        aria-controls={panelId}
        aria-label="Ask CareerOS"
        onClick={panel.toggle}
        className="flex h-12 cursor-pointer items-center gap-2 rounded-full bg-brand-500 px-4 text-sm font-semibold text-ink-950 shadow-lg shadow-brand-500/30 hover:bg-brand-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
      >
        <MessageCircle className="h-5 w-5" aria-hidden="true" />
        <span className="hidden sm:inline">Ask CareerOS</span>
      </button>
    </div>
  );
}
