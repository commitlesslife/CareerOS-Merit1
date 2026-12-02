"use client";

import { useId } from "react";

/**
 * The CareerOS "North Star" mark: a winding path from where you are (the
 * dot) toward a marigold star (your goal), over faint map contours.
 * Kept in sync with app/icon.svg and public/brand/careeros-mark.svg.
 */
export function LogoMark({ className = "h-9 w-9" }: { className?: string }) {
  const uid = useId().replace(/:/g, "");
  const bg = `logo-bg-${uid}`;
  const clip = `logo-clip-${uid}`;
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={bg} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#1f8069" />
          <stop offset="1" stopColor="#0f4c3f" />
        </linearGradient>
        <clipPath id={clip}>
          <rect x="2" y="2" width="60" height="60" rx="16" />
        </clipPath>
      </defs>
      <rect x="2" y="2" width="60" height="60" rx="16" fill={`url(#${bg})`} />
      <g
        clipPath={`url(#${clip})`}
        fill="none"
        stroke="#f8f3ea"
        strokeOpacity="0.09"
        strokeWidth="1.2"
      >
        {[11, 19, 27, 35].map((r) => (
          <circle key={r} cx="45" cy="19" r={r} />
        ))}
      </g>
      <path
        d="M15 49 C 15 39, 30.5 42.5, 29.5 32 S 32.5 24.5, 36.5 23.2"
        fill="none"
        stroke="#f8f3ea"
        strokeWidth="3.6"
        strokeLinecap="round"
      />
      <circle cx="39.3" cy="22.9" r="1.2" fill="#f8f3ea" fillOpacity="0.8" />
      <circle cx="41.7" cy="23" r="0.9" fill="#f8f3ea" fillOpacity="0.55" />
      <circle cx="15" cy="49" r="4.2" fill="#f8f3ea" />
      <circle cx="15" cy="49" r="1.7" fill="#0f4c3f" />
      <path
        d="M45 8 C 46.2 15.2, 48.6 17.6, 56 19 C 48.6 20.4, 46.2 22.8, 45 30 C 43.8 22.8, 41.4 20.4, 34 19 C 41.4 17.6, 43.8 15.2, 45 8 Z"
        fill="#f0a830"
      />
      <path
        d="M45 13.5 C 45.6 17, 46.8 18.2, 50 19 C 46.8 19.8, 45.6 21, 45 24.5 C 44.4 21, 43.2 19.8, 40 19 C 43.2 18.2, 44.4 17, 45 13.5 Z"
        fill="#f6c463"
      />
      <path
        d="M20 12 C 20.4 14.4, 21.2 15.2, 23.6 15.6 C 21.2 16, 20.4 16.8, 20 19.2 C 19.6 16.8, 18.8 16, 16.4 15.6 C 18.8 15.2, 19.6 14.4, 20 12 Z"
        fill="#f8f3ea"
        fillOpacity="0.75"
      />
    </svg>
  );
}

/** Mark + "CareerOS" wordmark (serif, with an italic "OS"). */
export function BrandLogo({ size = "md" }: { size?: "md" | "lg" }) {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark className={size === "lg" ? "h-10 w-10" : "h-9 w-9"} />
      <span
        className={`font-display font-semibold tracking-tight text-ink-100 ${size === "lg" ? "text-2xl" : "text-xl"}`}
      >
        Career<span className="font-medium text-brand-400 italic">OS</span>
      </span>
    </span>
  );
}
