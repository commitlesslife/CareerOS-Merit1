import { LOOP_DUR, PATH, TIMELINE } from "./constellation";

/** The comet travelling the constellation, pausing at each star. */
export function ShootingStar() {
  return (
    <g className="motion-reduce:hidden" aria-hidden="true">
      <g>
        <animateMotion
          dur={LOOP_DUR}
          repeatCount="indefinite"
          path={PATH}
          rotate="auto"
          calcMode="linear"
          keyPoints={TIMELINE.keyPoints}
          keyTimes={TIMELINE.keyTimes}
        />
        <path d="M0 -2.5 L-46 0 L0 2.5 Z" fill="url(#comet-tail)" />
        <circle r="4.5" fill="#fffaf0" />
        <circle r="9" fill="url(#star-halo)" />
      </g>
    </g>
  );
}
