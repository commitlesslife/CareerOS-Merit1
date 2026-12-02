import { LOOP_DUR, STOPS, TIMELINE, segmentKeyTimes } from "./constellation";

/** Lines that draw themselves behind the shooting star, one per segment. */
export function ConstellationTrail() {
  const { segLengths, departures, arrivals } = TIMELINE;
  return (
    <g className="motion-reduce:hidden" aria-hidden="true">
      {segLengths.map((len, i) => {
        const a = STOPS[i];
        const b = STOPS[i + 1];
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
              dur={LOOP_DUR}
              repeatCount="indefinite"
              values={`${len};${len};0;0;${len}`}
              keyTimes={segmentKeyTimes(departures[i], arrivals[i + 1])}
            />
          </line>
        );
      })}
    </g>
  );
}
