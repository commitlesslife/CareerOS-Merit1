interface StarStop {
  x: number;
  y: number;
  label: string;
  n: string;
  labelLeft?: boolean;
}

/** The five chapters as a constellation, ending at the North Star. */
const STOPS: StarStop[] = [
  { x: 72, y: 380, label: "Who am I?", n: "01" },
  { x: 168, y: 292, label: "Test-drive careers", n: "02" },
  { x: 300, y: 318, label: "Choose a future", n: "03" },
  { x: 410, y: 214, label: "Prove your skills", n: "04", labelLeft: true },
  { x: 318, y: 92, label: "Get selected", n: "05" },
];

const TRAVEL_S = 1.3;
const DWELL_S = 0.7;
const FINAL_DWELL_S = 2.2;

/** Builds the comet's timeline: travel between stars, pause at each, linger at the North Star. */
function buildTimeline(stops: StarStop[]) {
  // Rounded: Math.hypot's last digits differ between engines (Node vs Firefox),
  // which would make the server HTML and the client render disagree.
  const segLengths = stops
    .slice(1)
    .map((s, i) => Math.round(Math.hypot(s.x - stops[i].x, s.y - stops[i].y) * 100) / 100);
  const total = segLengths.reduce((a, b) => a + b, 0);
  const duration = DWELL_S + segLengths.length * (TRAVEL_S + DWELL_S) + FINAL_DWELL_S - DWELL_S;

  const points: number[] = [0, 0];
  const times: number[] = [0, DWELL_S];
  const arrivals: number[] = [0];
  const departures: number[] = [DWELL_S];
  let t = DWELL_S;
  let covered = 0;
  segLengths.forEach((len, i) => {
    covered += len;
    t += TRAVEL_S;
    arrivals.push(t);
    points.push(covered / total);
    times.push(t);
    const dwell = i === segLengths.length - 1 ? FINAL_DWELL_S : DWELL_S;
    t += dwell;
    departures.push(t);
    points.push(covered / total);
    times.push(Math.min(t, duration));
  });

  const norm = (x: number) => Number((x / duration).toFixed(4));
  return {
    duration,
    segLengths,
    keyPoints: points.map((p) => Number(p.toFixed(4))).join(";"),
    keyTimes: times.map(norm).join(";"),
    arrivals: arrivals.map(norm),
    departures: departures.map(norm),
  };
}

const TIMELINE = buildTimeline(STOPS);
const PATH = `M${STOPS.map((s) => `${s.x} ${s.y}`).join(" L")}`;

/** Deterministic pseudo-random generator so server and client render the same sky. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const rand = seeded(42);
const BACKGROUND_STARS = Array.from({ length: 95 }, () => ({
  x: Math.round(rand() * 520),
  y: Math.round(rand() * 460),
  r: Number((0.6 + rand() * 1.4).toFixed(2)),
}));

/**
 * The stars twinkle as three layers rather than 95 separate animations: each
 * layer is its own element whose opacity the GPU can animate without
 * repainting the sky every frame.
 */
const STAR_LAYERS = [
  { delay: "0s", duration: "3.2s" },
  { delay: "-1.1s", duration: "4.1s" },
  { delay: "-2.3s", duration: "5.3s" },
].map((timing, layer) => ({
  ...timing,
  stars: BACKGROUND_STARS.filter((_, i) => i % 3 === layer),
}));

/** Four-point sparkle path centred at (0,0). */
function sparkle(size: number): string {
  const s = size;
  const k = s * 0.18;
  return `M0 ${-s} C ${k} ${-k}, ${k} ${-k}, ${s} 0 C ${k} ${k}, ${k} ${k}, 0 ${s} C ${-k} ${k}, ${-k} ${k}, ${-s} 0 C ${-k} ${-k}, ${-k} ${-k}, 0 ${-s} Z`;
}

/**
 * Hero illustration: a night-sky constellation of the five chapters. A
 * shooting star travels star to star, lighting each one and drawing the
 * constellation line behind it, until it reaches the North Star.
 * Motion is decorative and hidden for reduced-motion users.
 */
export function NightSkyMap() {
  const { duration, keyPoints, keyTimes, arrivals, departures, segLengths } = TIMELINE;
  const dur = `${duration}s`;
  const end = 0.985;

  return (
    <figure className="relative overflow-hidden rounded-[2rem] bg-[radial-gradient(ellipse_at_70%_20%,#24315a_0%,#141a33_45%,#0a0e1f_100%)] shadow-[0_30px_60px_-30px_rgba(10,14,31,0.7)] ring-1 ring-white/10">
      {/* Falling stars streaking across the sky */}
      <span
        aria-hidden="true"
        className="animate-shooting-star pointer-events-none absolute top-[12%] right-[-10%] h-px w-28 bg-gradient-to-l from-white to-transparent motion-reduce:hidden"
      />
      <span
        aria-hidden="true"
        className="animate-shooting-star pointer-events-none absolute top-[34%] right-[-14%] h-px w-20 bg-gradient-to-l from-marigold-300 to-transparent [animation-delay:4.5s] motion-reduce:hidden"
      />

      {/* Twinkling background stars, in three GPU-composited layers */}
      {STAR_LAYERS.map((layer, i) => (
        <svg
          key={i}
          viewBox="0 0 520 460"
          aria-hidden="true"
          className="animate-twinkle pointer-events-none absolute inset-0 h-full w-full will-change-[opacity] motion-reduce:opacity-60"
          style={{ animationDelay: layer.delay, animationDuration: layer.duration }}
        >
          {layer.stars.map((s) => (
            <circle key={`${s.x}-${s.y}`} cx={s.x} cy={s.y} r={s.r} fill="#f8f3ea" />
          ))}
        </svg>
      ))}

      <svg
        viewBox="0 0 520 460"
        className="relative h-auto w-full"
        role="img"
        aria-labelledby="sky-title"
      >
        <title id="sky-title">
          A constellation of five stars — who am I, test-drive careers, choose a future, prove your
          skills — leading to a bright North Star labelled get selected.
        </title>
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

        {/* Milky Way haze */}
        <ellipse
          cx="300"
          cy="200"
          rx="320"
          ry="70"
          transform="rotate(-28 300 200)"
          fill="#ffffff"
          fillOpacity="0.035"
        />

        {/* Faint full constellation (always visible) */}
        <path
          d={PATH}
          fill="none"
          stroke="#f8f3ea"
          strokeOpacity="0.16"
          strokeWidth="1.2"
          strokeDasharray="2 6"
          strokeLinecap="round"
        />

        {/* Lines that draw themselves behind the shooting star */}
        <g className="motion-reduce:hidden" aria-hidden="true">
          {segLengths.map((len, i) => {
            const a = STOPS[i];
            const b = STOPS[i + 1];
            const leave = departures[i];
            const arrive = arrivals[i + 1];
            return (
              <line
                key={`seg-${a.n}`}
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                stroke="#f6c463"
                strokeOpacity="0.75"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeDasharray={len}
                strokeDashoffset={len}
              >
                <animate
                  attributeName="stroke-dashoffset"
                  dur={dur}
                  repeatCount="indefinite"
                  values={`${len};${len};0;0;${len}`}
                  keyTimes={`0;${leave};${arrive};${end};1`}
                />
              </line>
            );
          })}
        </g>

        {/* North Star glow */}
        <circle
          cx={STOPS[4].x}
          cy={STOPS[4].y}
          r="56"
          fill="url(#sky-glow)"
          className="animate-pulse"
        />

        {/* Chapter stars */}
        {STOPS.map((s, i) => {
          const isNorth = i === STOPS.length - 1;
          const arrive = arrivals[i];
          return (
            <g key={s.n} transform={`translate(${s.x} ${s.y})`}>
              <circle
                r={isNorth ? 22 : 14}
                fill="url(#star-halo)"
                opacity="0.35"
                className="motion-reduce:opacity-70"
              >
                <animate
                  attributeName="opacity"
                  dur={dur}
                  repeatCount="indefinite"
                  values="0.25;0.25;1;0.6;0.6;0.25"
                  keyTimes={`0;${Math.max(arrive - 0.005, 0)};${arrive + 0.0001};${Math.min(arrive + 0.06, end - 0.001)};${end};1`}
                />
              </circle>
              <path d={sparkle(isNorth ? 17 : 8)} fill={isNorth ? "#f0a830" : "#f8f3ea"} />
              {isNorth ? <path d={sparkle(8)} fill="#f6c463" /> : null}
              <text
                x={s.labelLeft ? -16 : isNorth ? 24 : 14}
                y={-12}
                textAnchor={s.labelLeft ? "end" : "start"}
                className="font-mono"
                fontSize="11"
                fill="#f8f3ea"
                fillOpacity="0.55"
              >
                {s.n}
              </text>
              <text
                x={s.labelLeft ? -16 : isNorth ? 24 : 14}
                y={isNorth ? 6 : 4}
                textAnchor={s.labelLeft ? "end" : "start"}
                fontSize={isNorth ? 16 : 14}
                fontWeight="600"
                fill={isNorth ? "#f6c463" : "#f8f3ea"}
              >
                {s.label}
              </text>
            </g>
          );
        })}

        {/* The shooting star travelling the constellation */}
        <g className="motion-reduce:hidden" aria-hidden="true">
          <g>
            <animateMotion
              dur={dur}
              repeatCount="indefinite"
              path={PATH}
              rotate="auto"
              calcMode="linear"
              keyPoints={keyPoints}
              keyTimes={keyTimes}
            />
            <path d="M0 -2.5 L-46 0 L0 2.5 Z" fill="url(#comet-tail)" />
            <circle r="4.5" fill="#fffaf0" />
            <circle r="9" fill="url(#star-halo)" />
          </g>
        </g>

        {/* You are here */}
        <g transform={`translate(${STOPS[0].x - 50} ${STOPS[0].y + 26})`}>
          <rect width="100" height="24" rx="12" fill="#f8f3ea" />
          <text x="50" y="16" textAnchor="middle" fontSize="11" fontWeight="600" fill="#141a33">
            You are here
          </text>
        </g>
      </svg>
    </figure>
  );
}
