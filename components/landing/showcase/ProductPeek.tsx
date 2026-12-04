"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import Image from "next/image";
import { useReducedMotion } from "@/components/ui/useReducedMotion";
import { ADVANCE_MS, nextTabIndex, SCREENS, type Screen } from "./screens";

/**
 * Moves to the next screen every few seconds until the visitor takes over: hovering or
 * focusing pauses it, choosing a tab stops it, and reduced motion turns it off.
 */
function useAutoAdvance(setActive: (update: (i: number) => number) => void) {
  const reducedMotion = useReducedMotion();
  const [paused, setPaused] = useState(false);
  const [stopped, setStopped] = useState(false);
  const running = !reducedMotion && !paused && !stopped;

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => setActive((i) => (i + 1) % SCREENS.length), ADVANCE_MS);
    return () => window.clearInterval(timer);
  }, [running, setActive]);

  return { running, stopped, pause: setPaused, stop: () => setStopped(true) };
}

interface ScreenTabsProps {
  baseId: string;
  active: number;
  showTimer: boolean;
  onChoose: (index: number) => void;
}

/** The tab row (WAI-ARIA tabs: arrow keys, Home and End move between tabs). */
function ScreenTabs({ baseId, active, showTimer, onChoose }: ScreenTabsProps) {
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const next = nextTabIndex(event.key, active, SCREENS.length);
    if (next === null) return;
    event.preventDefault();
    onChoose(next);
    tabRefs.current[next]?.focus();
  };
  return (
    <div
      role="tablist"
      aria-label="CareerOS screens"
      onKeyDown={onKeyDown}
      className="flex flex-wrap gap-2"
    >
      {SCREENS.map((s, i) => (
        <button
          key={s.id}
          ref={(node) => {
            tabRefs.current[i] = node;
          }}
          id={`${baseId}-tab-${s.id}`}
          type="button"
          role="tab"
          aria-selected={i === active}
          aria-controls={`${baseId}-panel`}
          tabIndex={i === active ? 0 : -1}
          onClick={() => onChoose(i)}
          className="relative cursor-pointer overflow-hidden rounded-full border border-ink-700 px-4 py-2 text-sm font-medium text-ink-200 transition-colors hover:border-brand-400 focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:outline-none aria-selected:border-brand-500 aria-selected:bg-brand-500 aria-selected:text-ink-950"
        >
          {s.tab}
          {i === active && showTimer ? (
            <span
              key={active}
              aria-hidden="true"
              className="showcase-timer absolute inset-x-0 bottom-0 h-0.5 bg-marigold-300"
              style={{ animationDuration: `${ADVANCE_MS}ms` }}
            />
          ) : null}
        </button>
      ))}
    </div>
  );
}

interface ScreenPanelProps {
  baseId: string;
  active: number;
  /** Announce caption changes only when the visitor chose the screen. */
  announce: boolean;
}

/** A browser window showing every screen stacked, with only the active one visible. */
function ScreenPanel({ baseId, active, announce }: ScreenPanelProps) {
  const screen: Screen = SCREENS[active];
  return (
    <div
      id={`${baseId}-panel`}
      role="tabpanel"
      aria-labelledby={`${baseId}-tab-${screen.id}`}
      className="mt-5 overflow-hidden rounded-2xl border border-ink-800 bg-surface shadow-[0_30px_60px_-30px_rgba(40,30,10,0.45)]"
    >
      <div className="flex items-center gap-2 border-b border-ink-800 bg-surface-raised px-4 py-2.5">
        {["bg-[#e5786d]", "bg-[#e8b84f]", "bg-[#74b77a]"].map((dot) => (
          <span key={dot} aria-hidden="true" className={`h-3 w-3 rounded-full ${dot}`} />
        ))}
        <span className="ml-3 truncate rounded-full bg-surface px-3 py-1 font-mono text-xs text-ink-400">
          careeros{screen.path}
        </span>
      </div>
      <div className="relative aspect-[16/10]">
        {SCREENS.map((s, i) => (
          <Image
            key={s.id}
            src={s.src}
            alt={i === active ? s.alt : ""}
            aria-hidden={i !== active}
            width={1600}
            height={1000}
            unoptimized
            className={`absolute inset-0 h-full w-full object-cover object-top transition-opacity duration-(--duration-slow) ${i === active ? "opacity-100" : "opacity-0"}`}
          />
        ))}
      </div>
      <div className="border-t border-ink-800 px-5 py-4" aria-live={announce ? "polite" : "off"}>
        <p className="font-display text-xl font-semibold text-ink-100">{screen.title}</p>
        <p className="mt-1 text-sm text-ink-300">{screen.caption}</p>
      </div>
    </div>
  );
}

/** A tabbed, self-advancing window onto real CareerOS screens. */
export function ProductPeek() {
  const [active, setActive] = useState(0);
  const auto = useAutoAdvance(setActive);
  const baseId = useId();
  const choose = (index: number) => {
    auto.stop();
    setActive(index);
  };
  return (
    <div
      onMouseEnter={() => auto.pause(true)}
      onMouseLeave={() => auto.pause(false)}
      onFocus={() => auto.pause(true)}
      onBlur={() => auto.pause(false)}
    >
      <ScreenTabs baseId={baseId} active={active} showTimer={auto.running} onChoose={choose} />
      <ScreenPanel baseId={baseId} active={active} announce={auto.stopped} />
    </div>
  );
}
