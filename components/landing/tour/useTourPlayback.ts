"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "@/components/ui/useReducedMotion";
import { moveStep, TOUR_STEP_MS } from "./tourStops";

/**
 * Which area the star is at, and whether it travels on by itself. Auto-play starts with
 * the tour unless the visitor prefers reduced motion, and stops at the last area.
 */
export function useTourPlayback(count: number) {
  const reducedMotion = useReducedMotion();
  const [step, setStep] = useState(0);
  const [autoPlay, setAutoPlay] = useState(!reducedMotion);
  const atEnd = step === count - 1;
  const playing = autoPlay && !atEnd;

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => setStep((s) => moveStep(s, 1, count)), TOUR_STEP_MS);
    return () => window.clearTimeout(timer);
  }, [playing, step, count]);

  /** Manual moves take over from auto-play. */
  const go = (delta: number) => {
    setAutoPlay(false);
    setStep((s) => moveStep(s, delta, count));
  };

  const togglePlay = () => {
    if (playing) return setAutoPlay(false);
    if (atEnd) setStep(0);
    setAutoPlay(true);
  };

  return {
    step,
    atEnd,
    playing,
    reducedMotion,
    next: () => go(1),
    previous: () => go(-1),
    jumpTo: (index: number) => go(index - step),
    togglePlay,
  };
}
