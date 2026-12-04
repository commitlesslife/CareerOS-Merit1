"use client";

import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui";
import { useOpenTour } from "./TourProvider";

/**
 * A pulsing button over the hero's North Star. Its visible hint ("Tap the star") is part of
 * the accessible name, so voice users can say what they see.
 */
export function NorthStarTrigger() {
  const openTour = useOpenTour();
  return (
    <button
      type="button"
      onClick={(event) => openTour(event.currentTarget)}
      aria-label="Tap the star: take the night-sky tour of the eight career areas"
      className="group absolute top-[20%] left-[61.2%] z-10 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full focus-visible:ring-2 focus-visible:ring-marigold-300 focus-visible:outline-none"
    >
      <span className="north-star-pulse h-9 w-9 rounded-full" />
      <span className="absolute bottom-full mb-1 rounded-full bg-[#0a0e1f]/85 px-2.5 py-1 font-mono text-[10px] tracking-wider whitespace-nowrap text-marigold-300 transition-colors group-hover:text-marigold-400">
        Tap the star
      </span>
    </button>
  );
}

/** The same tour, offered beside the eight areas. */
export function TourButton() {
  const openTour = useOpenTour();
  return (
    <Button variant="outline" size="md" onClick={(event) => openTour(event.currentTarget)}>
      <Sparkles className="h-4 w-4 text-marigold-500" aria-hidden="true" />
      Take the night-sky tour
    </Button>
  );
}
