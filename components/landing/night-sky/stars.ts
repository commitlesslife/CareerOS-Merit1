export interface BackgroundStar {
  x: number;
  y: number;
  r: number;
}

export interface StarLayer {
  delay: string;
  duration: string;
  stars: BackgroundStar[];
}

/** Deterministic pseudo-random generator so server and client render the same sky. */
export function seeded(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** Scatters `count` small stars across the 520×460 sky using the seeded generator. */
export function backgroundStars(seed: number, count: number): BackgroundStar[] {
  const rand = seeded(seed);
  return Array.from({ length: count }, () => ({
    x: Math.round(rand() * 520),
    y: Math.round(rand() * 460),
    r: Number((0.6 + rand() * 1.4).toFixed(2)),
  }));
}

const LAYER_TIMINGS = [
  { delay: "0s", duration: "3.2s" },
  { delay: "-1.1s", duration: "4.1s" },
  { delay: "-2.3s", duration: "5.3s" },
];

/**
 * The stars twinkle as three layers rather than 95 separate animations: each
 * layer is its own element whose opacity the GPU can animate without
 * repainting the sky every frame.
 */
export const STAR_LAYERS: StarLayer[] = (() => {
  const stars = backgroundStars(42, 95);
  return LAYER_TIMINGS.map((timing, layer) => ({
    ...timing,
    stars: stars.filter((_, i) => i % LAYER_TIMINGS.length === layer),
  }));
})();

/** Four-point sparkle path centred at (0,0). */
export function sparkle(size: number): string {
  const s = size;
  const k = s * 0.18;
  return `M0 ${-s} C ${k} ${-k}, ${k} ${-k}, ${s} 0 C ${k} ${k}, ${k} ${k}, 0 ${s} C ${-k} ${k}, ${-k} ${k}, ${-s} 0 C ${-k} ${-k}, ${-k} ${-k}, 0 ${-s} Z`;
}
