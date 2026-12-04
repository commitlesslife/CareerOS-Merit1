"use client";

import type { Ref } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { TourStop } from "./tourStops";

export type StopState = "visited" | "current" | "upcoming";

const CARD: Record<StopState, string> = {
  current:
    "border-marigold-300 bg-[#1f2a52]/95 shadow-[0_0_40px_-8px_rgba(246,196,99,0.55)] md:scale-[1.03]",
  visited: "border-white/25 bg-[#18203f]/95",
  upcoming: "border-white/10 bg-[#121831]/90",
};

const NODE: Record<StopState, string> = {
  current: "border-marigold-300 bg-marigold-300 shadow-[0_0_24px_6px_rgba(246,196,99,0.6)]",
  visited: "border-marigold-300 bg-marigold-300/70",
  upcoming: "border-white/40 bg-[#141a33]",
};

interface TourStopRowProps {
  stop: TourStop;
  index: number;
  state: StopState;
  anchorRef: (node: HTMLElement | null) => void;
  onSelect: () => void;
  ref?: Ref<HTMLLIElement>;
}

/**
 * One area on the route: its star on the line, and a card that lights up when the
 * travelling star arrives. On wide screens the cards alternate sides of the route.
 */
export function TourStopRow({ stop, index, state, anchorRef, onSelect, ref }: TourStopRowProps) {
  const left = index % 2 === 0;
  return (
    <li
      ref={ref}
      aria-current={state === "current" ? "step" : undefined}
      className="grid grid-cols-[2.5rem_1fr] items-center gap-4 md:grid-cols-[1fr_6rem_1fr]"
    >
      <span className="col-start-1 row-start-1 flex justify-center md:col-start-2">
        <span
          ref={anchorRef}
          aria-hidden="true"
          className={`block h-4 w-4 rounded-full border-2 transition-all duration-(--duration-slow) ${NODE[state]} ${left ? "md:-translate-x-5" : "md:translate-x-5"}`}
        />
      </span>
      <div
        className={`col-start-2 row-start-1 rounded-2xl border p-5 transition-all duration-(--duration-slow) ${CARD[state]} ${left ? "md:col-start-1" : "md:col-start-3"}`}
      >
        <button
          type="button"
          onClick={onSelect}
          className="block w-full cursor-pointer rounded-lg text-left focus-visible:ring-2 focus-visible:ring-marigold-300 focus-visible:outline-none"
        >
          <span className="font-mono text-xs text-marigold-300">
            {String(stop.id).padStart(2, "0")} · {stop.question}
          </span>
          <span className="mt-1 block font-display text-2xl font-semibold text-ink-950">
            {stop.title}
          </span>
          <span className="mt-2 block text-sm leading-relaxed text-ink-800">{stop.summary}</span>
        </button>
        <Link
          href={stop.href}
          className="mt-3 inline-flex items-center gap-1.5 rounded-lg text-sm font-medium text-marigold-300 hover:text-marigold-400 focus-visible:ring-2 focus-visible:ring-marigold-300 focus-visible:outline-none"
        >
          Open {stop.linkLabel}
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </li>
  );
}
