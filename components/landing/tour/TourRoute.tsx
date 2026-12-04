"use client";

import type { CSSProperties } from "react";
import { distancesAlong, tourPath, type Point } from "./tourStops";

interface TourRouteProps {
  points: readonly Point[];
  step: number;
}

/**
 * The route through every area, the part already travelled, and the star travelling it.
 * The star follows the same curve with CSS offset-path, and the lit line grows in step.
 */
export function TourRoute({ points, step }: TourRouteProps) {
  if (points.length < 2) return null;
  const d = tourPath(points);
  const distances = distancesAlong(points);
  const total = distances[distances.length - 1] || 1;
  const travelled = distances[step] ?? 0;
  const starStyle = {
    offsetPath: `path("${d}")`,
    offsetDistance: `${travelled}px`,
  } as CSSProperties;

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <svg className="absolute inset-0 h-full w-full overflow-visible">
        <path
          d={d}
          fill="none"
          stroke="rgb(248 243 234 / 0.22)"
          strokeWidth="2"
          strokeDasharray="4 8"
        />
        <path
          d={d}
          fill="none"
          stroke="#f6c463"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={total}
          strokeDashoffset={total - travelled}
          className="transition-[stroke-dashoffset] duration-[1100ms] ease-route"
        />
      </svg>
      <span className="tour-star absolute top-0 left-0" style={starStyle}>
        <svg viewBox="0 0 44 44" className="h-11 w-11 drop-shadow-[0_0_14px_rgba(240,168,48,0.95)]">
          <path
            d="M22 0 C 23.4 15, 29 20.6, 44 22 C 29 23.4, 23.4 29, 22 44 C 20.6 29, 15 23.4, 0 22 C 15 20.6, 20.6 15, 22 0 Z"
            fill="#f0a830"
          />
          <path
            d="M22 9 C 22.7 18, 26 21.3, 35 22 C 26 22.7, 22.7 26, 22 35 C 21.3 26, 18 22.7, 9 22 C 18 21.3, 21.3 18, 22 9 Z"
            fill="#f6c463"
          />
        </svg>
      </span>
    </div>
  );
}
