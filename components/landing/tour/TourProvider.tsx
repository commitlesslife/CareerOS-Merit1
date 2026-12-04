"use client";

import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { NightSkyTour, type TourOrigin } from "./NightSkyTour";

type OpenTour = (from?: HTMLElement | null) => void;

const OpenTourContext = createContext<OpenTour>(() => {});

/** Opens the night-sky tour, growing out of the element that was clicked. */
export function useOpenTour(): OpenTour {
  return useContext(OpenTourContext);
}

/** Centre of an element as percentages of the viewport, or the hero star's usual place. */
function originOf(element?: HTMLElement | null): TourOrigin {
  if (!element) return { x: 60, y: 25 };
  const box = element.getBoundingClientRect();
  return {
    x: Math.round(((box.left + box.width / 2) / window.innerWidth) * 100),
    y: Math.round(((box.top + box.height / 2) / window.innerHeight) * 100),
  };
}

/** Holds the tour for the landing page; it is only mounted while open. */
export function TourProvider({ children }: { children: ReactNode }) {
  const [origin, setOrigin] = useState<TourOrigin | null>(null);
  const open = useCallback<OpenTour>((from) => setOrigin(originOf(from)), []);
  const close = useCallback(() => setOrigin(null), []);
  return (
    <OpenTourContext value={open}>
      {children}
      {origin ? <NightSkyTour origin={origin} onClose={close} /> : null}
    </OpenTourContext>
  );
}
