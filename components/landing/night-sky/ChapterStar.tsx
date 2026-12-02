import { LOOP_DUR, haloKeyTimes, type StarStop } from "./constellation";
import { sparkle } from "./stars";

interface StarLook {
  haloRadius: number;
  sparkleSize: number;
  sparkleFill: string;
  labelX: number;
  labelY: number;
  labelSize: number;
  labelFill: string;
}

/** How an ordinary chapter star differs from the North Star at the end of the route. */
const LOOKS: Record<"chapter" | "north", StarLook> = {
  chapter: {
    haloRadius: 14,
    sparkleSize: 8,
    sparkleFill: "#f8f3ea",
    labelX: 14,
    labelY: 4,
    labelSize: 14,
    labelFill: "#f8f3ea",
  },
  north: {
    haloRadius: 22,
    sparkleSize: 17,
    sparkleFill: "#f0a830",
    labelX: 24,
    labelY: 6,
    labelSize: 16,
    labelFill: "#f6c463",
  },
};

/** Labels sit right of the star, unless the stop asks for the left side. */
function labelPlacement(stop: StarStop, look: StarLook) {
  return stop.labelLeft
    ? { x: -16, textAnchor: "end" as const }
    : { x: look.labelX, textAnchor: "start" as const };
}

export interface ChapterStarProps {
  stop: StarStop;
  /** Normalised loop time at which the comet reaches this star. */
  arrive: number;
  isNorth: boolean;
}

/** One chapter star: a halo that flares when the comet arrives, a sparkle and its labels. */
export function ChapterStar({ stop, arrive, isNorth }: ChapterStarProps) {
  const look = LOOKS[isNorth ? "north" : "chapter"];
  const label = labelPlacement(stop, look);
  return (
    <g transform={`translate(${stop.x} ${stop.y})`}>
      <circle
        r={look.haloRadius}
        fill="url(#star-halo)"
        opacity="0.35"
        className="motion-reduce:opacity-70"
      >
        <animate
          attributeName="opacity"
          dur={LOOP_DUR}
          repeatCount="indefinite"
          values="0.25;0.25;1;0.6;0.6;0.25"
          keyTimes={haloKeyTimes(arrive)}
        />
      </circle>
      <path d={sparkle(look.sparkleSize)} fill={look.sparkleFill} />
      {isNorth ? <path d={sparkle(8)} fill="#f6c463" /> : null}
      <text
        x={label.x}
        y={-12}
        textAnchor={label.textAnchor}
        className="font-mono"
        fontSize="11"
        fill="#f8f3ea"
        fillOpacity="0.55"
      >
        {stop.n}
      </text>
      <text
        x={label.x}
        y={look.labelY}
        textAnchor={label.textAnchor}
        fontSize={look.labelSize}
        fontWeight="600"
        fill={look.labelFill}
      >
        {stop.label}
      </text>
    </g>
  );
}
