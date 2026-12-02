/** Stops drawn on the hero route map, positioned in the SVG's 520×460 space. */
const STOPS: { x: number; y: number; label: string; n: string; labelLeft?: boolean }[] = [
  { x: 70, y: 390, label: "Who am I?", n: "01" },
  { x: 190, y: 300, label: "Test-drive careers", n: "02" },
  { x: 330, y: 330, label: "Choose a future", n: "03" },
  { x: 420, y: 220, label: "Prove your skills", n: "04", labelLeft: true },
  { x: 300, y: 110, label: "Get selected", n: "05" },
];

const ROUTE =
  "M70 390 C 110 340, 150 320, 190 300 S 290 360, 330 330 S 440 280, 420 220 S 360 120, 300 110";

/**
 * Hero illustration: a hand-drawn style route across contour lines with
 * five chapter stops. The route draws itself on load (disabled for
 * reduced-motion users via the global rule).
 */
export function RouteMap() {
  return (
    <figure className="relative">
      <svg
        viewBox="0 0 520 460"
        className="h-auto w-full"
        role="img"
        aria-labelledby="route-map-title"
      >
        <title id="route-map-title">
          A route map with five stops: who am I, test-drive careers, choose a future, prove your
          skills, get selected.
        </title>
        <g fill="none" className="stroke-ink-700" strokeWidth="1">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <ellipse
              key={i}
              cx="300"
              cy="210"
              rx={70 + i * 42}
              ry={40 + i * 30}
              strokeOpacity={0.55 - i * 0.07}
              transform="rotate(-12 300 210)"
            />
          ))}
        </g>
        <path
          d={ROUTE}
          fill="none"
          className="stroke-ink-800"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <path
          d={ROUTE}
          fill="none"
          className="animate-draw-route stroke-marigold-400"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray="1200"
          strokeDashoffset="1200"
        />
        {/* A traveller dot walking the route (hidden for reduced-motion users). */}
        <g className="motion-reduce:hidden">
          <circle r="7" className="fill-marigold-400 stroke-surface" strokeWidth="3">
            <animateMotion dur="7s" begin="2.4s" repeatCount="indefinite" path={ROUTE} />
          </circle>
        </g>
        {STOPS.map((s, i) => (
          <g key={s.n}>
            <circle
              cx={s.x}
              cy={s.y}
              r={i === STOPS.length - 1 ? 14 : 10}
              className={
                i === STOPS.length - 1 ? "fill-brand-500" : "fill-surface stroke-brand-500"
              }
              strokeWidth="3"
            />
            <text
              x={s.labelLeft ? s.x - 18 : s.x + 18}
              y={s.y - 12}
              textAnchor={s.labelLeft ? "end" : "start"}
              className="fill-ink-300 font-mono"
              fontSize="11"
            >
              {s.n}
            </text>
            <text
              x={s.labelLeft ? s.x - 18 : s.x + 18}
              y={s.y + 4}
              textAnchor={s.labelLeft ? "end" : "start"}
              className="fill-ink-100"
              fontSize="14"
              fontWeight="600"
            >
              {s.label}
            </text>
          </g>
        ))}
        <g transform="translate(36 412)">
          <rect width="104" height="26" rx="13" className="fill-ink-100" />
          <text
            x="52"
            y="17"
            textAnchor="middle"
            className="fill-ink-950"
            fontSize="11"
            fontWeight="600"
          >
            You are here
          </text>
        </g>
      </svg>
    </figure>
  );
}
