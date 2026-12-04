import { STAR_LAYERS } from "./stars";

/** Two falling stars streaking across the sky (decorative). */
export function FallingStars() {
  return (
    <>
      <span
        aria-hidden="true"
        className="animate-shooting-star pointer-events-none absolute top-[12%] right-[-10%] h-px w-28 bg-gradient-to-l from-white to-transparent motion-reduce:hidden"
      />
      <span
        aria-hidden="true"
        className="animate-shooting-star pointer-events-none absolute top-[34%] right-[-14%] h-px w-20 bg-gradient-to-l from-marigold-300 to-transparent [animation-delay:4.5s] motion-reduce:hidden"
      />
    </>
  );
}

/**
 * Twinkling background stars, in three GPU-composited layers. `cover` fills any shape
 * (cropping the edges) instead of fitting the hero's proportions.
 */
export function TwinklingStars({ cover = false }: { cover?: boolean }) {
  return STAR_LAYERS.map((layer, i) => (
    <svg
      key={i}
      viewBox="0 0 520 460"
      preserveAspectRatio={cover ? "xMidYMid slice" : undefined}
      aria-hidden="true"
      className="animate-twinkle pointer-events-none absolute inset-0 h-full w-full will-change-[opacity] motion-reduce:opacity-60"
      style={{ animationDelay: layer.delay, animationDuration: layer.duration }}
    >
      {layer.stars.map((s) => (
        <circle key={`${s.x}-${s.y}`} cx={s.x} cy={s.y} r={s.r} fill="#f8f3ea" />
      ))}
    </svg>
  ));
}
