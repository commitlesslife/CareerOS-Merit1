import { NORTH_STAR, PATH, STOPS } from "./constellation";

/** Gradients shared by the glow, star halos and comet tail. */
export function SkyDefs() {
  return (
    <defs>
      <radialGradient id="sky-glow">
        <stop offset="0" stopColor="#f6c463" stopOpacity="0.55" />
        <stop offset="1" stopColor="#f6c463" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="star-halo">
        <stop offset="0" stopColor="#ffffff" stopOpacity="0.7" />
        <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="comet-tail" x1="1" y1="0" x2="0" y2="0">
        <stop offset="0" stopColor="#fff7e0" stopOpacity="0.95" />
        <stop offset="1" stopColor="#f6c463" stopOpacity="0" />
      </linearGradient>
    </defs>
  );
}

/** Milky Way haze across the sky. */
export function MilkyWay() {
  return (
    <ellipse
      cx="300"
      cy="200"
      rx="320"
      ry="70"
      transform="rotate(-28 300 200)"
      fill="#ffffff"
      fillOpacity="0.035"
    />
  );
}

/** Faint full constellation (always visible). */
export function FaintConstellation() {
  return (
    <path
      d={PATH}
      fill="none"
      stroke="#f8f3ea"
      strokeOpacity="0.16"
      strokeWidth="1.2"
      strokeDasharray="2 6"
      strokeLinecap="round"
    />
  );
}

/** Pulsing glow behind the North Star. */
export function NorthStarGlow() {
  return (
    <circle
      cx={NORTH_STAR.x}
      cy={NORTH_STAR.y}
      r="56"
      fill="url(#sky-glow)"
      className="animate-pulse"
    />
  );
}

/** "You are here" pill under the first chapter star. */
export function YouAreHere() {
  const start = STOPS[0];
  return (
    <g transform={`translate(${start.x - 50} ${start.y + 26})`}>
      <rect width="100" height="24" rx="12" fill="#f8f3ea" />
      <text x="50" y="16" textAnchor="middle" fontSize="11" fontWeight="600" fill="#141a33">
        You are here
      </text>
    </g>
  );
}
