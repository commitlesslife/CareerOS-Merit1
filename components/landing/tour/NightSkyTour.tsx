"use client";

import { useEffect, useRef, type CSSProperties, type KeyboardEvent, type RefObject } from "react";
import { X } from "lucide-react";
import { TwinklingStars } from "../night-sky/SkyBackdrop";
import { TourControls } from "./TourControls";
import { TourRoute } from "./TourRoute";
import { TourStopRow, type StopState } from "./TourStopRow";
import { TOUR_STOPS } from "./tourStops";
import { useStopPoints } from "./useStopPoints";
import { useTourPlayback } from "./useTourPlayback";

/** Where the tour grows from: the clicked star, as percentages of the viewport. */
export interface TourOrigin {
  x: number;
  y: number;
}

function stopState(index: number, step: number): StopState {
  if (index === step) return "current";
  return index < step ? "visited" : "upcoming";
}

/** Opens the native modal dialog (focus trap, Escape, inert page) once it is mounted. */
function useModal(ref: RefObject<HTMLDialogElement | null>, onClose: () => void) {
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (typeof dialog.showModal !== "function") dialog.setAttribute("open", "");
    else if (!dialog.open) dialog.showModal();
    dialog.addEventListener("close", onClose);
    return () => dialog.removeEventListener("close", onClose);
  }, [ref, onClose]);
}

/** Keeps the area the star has reached in the middle of the screen. */
function useFollowStep(step: number, smooth: boolean) {
  const rows = useRef<(HTMLLIElement | null)[]>([]);
  useEffect(() => {
    rows.current[step]?.scrollIntoView?.({ block: "center", behavior: smooth ? "smooth" : "auto" });
  }, [step, smooth]);
  return rows;
}

function TourHeader({ onClose }: { onClose: () => void }) {
  return (
    <header className="flex items-start justify-between gap-4 px-6 pt-6 pb-2">
      <div>
        <p className="font-mono text-xs tracking-[0.2em] text-marigold-300 uppercase">
          The night-sky tour
        </p>
        <h2 id="tour-title" className="mt-2 font-display text-3xl font-semibold sm:text-4xl">
          Eight areas. <em className="font-normal italic">One North Star.</em>
        </h2>
      </div>
      <button
        type="button"
        onClick={onClose}
        aria-label="Close the tour"
        className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/25 hover:border-marigold-300 hover:text-marigold-300 focus-visible:ring-2 focus-visible:ring-marigold-300 focus-visible:outline-none"
      >
        <X className="h-5 w-5" aria-hidden="true" />
      </button>
    </header>
  );
}

/**
 * The night-sky tour: the hero's North Star opens into a full night sky, and a star travels
 * down a route through the eight areas of the Career OS, lighting each one as it arrives.
 */
export function NightSkyTour({ origin, onClose }: { origin: TourOrigin; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  useModal(dialogRef, onClose);
  const trailRef = useRef<HTMLDivElement>(null);
  const { points, anchorRef } = useStopPoints(trailRef);
  const tour = useTourPlayback(TOUR_STOPS.length);
  const rows = useFollowStep(tour.step, !tour.reducedMotion);

  const close = () => {
    const dialog = dialogRef.current;
    if (dialog && typeof dialog.close === "function") dialog.close();
    else onClose();
  };
  const onKeyDown = (event: KeyboardEvent<HTMLDialogElement>) => {
    if (event.key === "ArrowRight") tour.next();
    if (event.key === "ArrowLeft") tour.previous();
  };
  const originStyle = {
    "--tour-origin-x": `${origin.x}%`,
    "--tour-origin-y": `${origin.y}%`,
  } as CSSProperties;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="tour-title"
      onKeyDown={onKeyDown}
      style={originStyle}
      className="tour-dialog m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden bg-[radial-gradient(ellipse_at_70%_10%,#24315a_0%,#141a33_45%,#0a0e1f_100%)] p-0 text-ink-950"
    >
      <TwinklingStars cover />
      <div className="relative flex h-full flex-col">
        <TourHeader onClose={close} />
        <div className="relative flex-1 overflow-y-auto px-4 sm:px-6">
          <div ref={trailRef} className="relative mx-auto max-w-4xl py-[30vh]">
            <TourRoute points={points} step={tour.step} />
            <ol className="relative space-y-8 md:space-y-2">
              {TOUR_STOPS.map((stop, i) => (
                <TourStopRow
                  key={stop.id}
                  ref={(node) => {
                    rows.current[i] = node;
                  }}
                  stop={stop}
                  index={i}
                  state={stopState(i, tour.step)}
                  anchorRef={anchorRef(i)}
                  onSelect={() => tour.jumpTo(i)}
                />
              ))}
            </ol>
          </div>
        </div>
        <TourControls
          step={tour.step}
          atEnd={tour.atEnd}
          playing={tour.playing}
          onPrevious={tour.previous}
          onNext={tour.next}
          onTogglePlay={tour.togglePlay}
        />
      </div>
    </dialog>
  );
}
