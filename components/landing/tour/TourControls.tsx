"use client";

import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { DemoStartButton } from "@/components/landing/DemoStartButton";
import { LinkButton } from "@/components/ui";
import { TOUR_STOPS } from "./tourStops";

interface TourControlsProps {
  step: number;
  atEnd: boolean;
  playing: boolean;
  onPrevious: () => void;
  onNext: () => void;
  onTogglePlay: () => void;
}

const ROUND =
  "flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/25 text-ink-950 transition-colors hover:border-marigold-300 hover:text-marigold-300 focus-visible:ring-2 focus-visible:ring-marigold-300 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40";

/** Back, play or pause, next; at the last area, the ways to start. */
export function TourControls({
  step,
  atEnd,
  playing,
  onPrevious,
  onNext,
  onTogglePlay,
}: TourControlsProps) {
  const stop = TOUR_STOPS[step];
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 bg-[#0a0e1f]/85 px-6 py-4 backdrop-blur">
      <p className="text-sm text-ink-800" aria-live="polite">
        <span className="font-mono text-marigold-300">
          Area {step + 1} of {TOUR_STOPS.length}
        </span>{" "}
        · {stop?.title}
      </p>
      <div className="flex items-center gap-2" role="group" aria-label="Tour controls">
        <button
          type="button"
          onClick={onPrevious}
          disabled={step === 0}
          aria-label="Previous area"
          className={ROUND}
        >
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={onTogglePlay}
          aria-label={playing ? "Pause the tour" : "Play the tour"}
          className={ROUND}
        >
          {playing ? (
            <Pause className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Play className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
        <button
          type="button"
          onClick={onNext}
          disabled={atEnd}
          aria-label="Next area"
          className={ROUND}
        >
          <ChevronRight className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
      {atEnd ? (
        <div className="flex w-full flex-wrap items-center gap-3 sm:w-auto">
          <LinkButton href="/onboard" size="md">
            Start my journey
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </LinkButton>
          <DemoStartButton persona="priya" appearance="inline">
            <span className="text-marigold-300">Follow Priya&apos;s story</span>
          </DemoStartButton>
        </div>
      ) : null}
    </div>
  );
}
