import { CAREER_AREAS } from "@/lib/career-areas";

/** One stop on the night-sky tour: a career area and the screen that serves it first. */
export interface TourStop {
  id: number;
  title: string;
  question: string;
  summary: string;
  href: string;
  linkLabel: string;
}

export const TOUR_STOPS: readonly TourStop[] = CAREER_AREAS.map((area) => ({
  id: area.id,
  title: area.title,
  question: area.question,
  summary: area.summary,
  href: area.links[0]?.href ?? "/base-camp",
  linkLabel: area.links[0]?.label ?? "Base Camp",
}));

/** How long the star rests at each area before travelling on. */
export const TOUR_STEP_MS = 2800;

export interface Point {
  x: number;
  y: number;
}

const round = (n: number) => Math.round(n * 10) / 10;

/** The two control points that make a soft vertical S-curve from one stop to the next. */
function controls(from: Point, to: Point): [Point, Point] {
  const midY = (from.y + to.y) / 2;
  return [
    { x: from.x, y: midY },
    { x: to.x, y: midY },
  ];
}

/** SVG path data through every point, in order, as gentle S-curves. */
export function tourPath(points: readonly Point[]): string {
  const [first, ...rest] = points;
  if (!first) return "";
  let d = `M${round(first.x)} ${round(first.y)}`;
  let from = first;
  for (const to of rest) {
    const [c1, c2] = controls(from, to);
    d += ` C${round(c1.x)} ${round(c1.y)} ${round(c2.x)} ${round(c2.y)} ${round(to.x)} ${round(to.y)}`;
    from = to;
  }
  return d;
}

interface Cubic {
  p0: Point;
  c1: Point;
  c2: Point;
  p1: Point;
}

/** A point on a cubic Bézier curve at t (0 to 1). */
function bezierPoint({ p0, c1, c2, p1 }: Cubic, t: number): Point {
  const u = 1 - t;
  const a = u * u * u;
  const b = 3 * u * u * t;
  const c = 3 * u * t * t;
  const d = t * t * t;
  return {
    x: a * p0.x + b * c1.x + c * c2.x + d * p1.x,
    y: a * p0.y + b * c1.y + c * c2.y + d * p1.y,
  };
}

/** Length of one S-curve, measured by summing short straight pieces along it. */
export function curveLength(from: Point, to: Point, samples = 32): number {
  const [c1, c2] = controls(from, to);
  const curve: Cubic = { p0: from, c1, c2, p1: to };
  let length = 0;
  let previous = from;
  for (let i = 1; i <= samples; i++) {
    const next = bezierPoint(curve, i / samples);
    length += Math.hypot(next.x - previous.x, next.y - previous.y);
    previous = next;
  }
  return length;
}

/** Distance along the path at which the star reaches each stop (the first is 0). */
export function distancesAlong(points: readonly Point[]): number[] {
  const distances: number[] = [];
  let total = 0;
  points.forEach((point, i) => {
    if (i > 0) total += curveLength(points[i - 1], point);
    distances.push(round(total));
  });
  return distances;
}

/** Moves a step forward or back, staying within the tour. */
export function moveStep(step: number, delta: number, count: number): number {
  return Math.min(count - 1, Math.max(0, step + delta));
}
