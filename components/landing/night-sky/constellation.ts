export interface StarStop {
  x: number;
  y: number;
  label: string;
  n: string;
  labelLeft?: boolean;
}

/** The five chapters as a constellation, ending at the North Star. */
export const STOPS: StarStop[] = [
  { x: 72, y: 380, label: "Who am I?", n: "01" },
  { x: 168, y: 292, label: "Test-drive careers", n: "02" },
  { x: 300, y: 318, label: "Choose a future", n: "03" },
  { x: 410, y: 214, label: "Prove your skills", n: "04", labelLeft: true },
  { x: 318, y: 92, label: "Get selected", n: "05" },
];

const TRAVEL_S = 1.3;
const DWELL_S = 0.7;
const FINAL_DWELL_S = 2.2;

/** Normalised time at which every animation resets for the next loop. */
export const LOOP_END = 0.985;

export interface Timeline {
  duration: number;
  segLengths: number[];
  keyPoints: string;
  keyTimes: string;
  arrivals: number[];
  departures: number[];
}

/**
 * Length of each segment between consecutive stops. Rounded: Math.hypot's last
 * digits differ between engines (Node vs Firefox), which would make the server
 * HTML and the client render disagree.
 */
export function segmentLengths(stops: StarStop[]): number[] {
  return stops
    .slice(1)
    .map((s, i) => Math.round(Math.hypot(s.x - stops[i].x, s.y - stops[i].y) * 100) / 100);
}

/** Builds the comet's timeline: travel between stars, pause at each, linger at the North Star. */
export function buildTimeline(stops: StarStop[]): Timeline {
  const segLengths = segmentLengths(stops);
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

/** SVG path through every stop, in order. */
export function constellationPath(stops: StarStop[]): string {
  return `M${stops.map((s) => `${s.x} ${s.y}`).join(" L")}`;
}

/** keyTimes for a star's halo: dim, flare on arrival, settle, then reset at loop end. */
export function haloKeyTimes(arrive: number): string {
  const before = Math.max(arrive - 0.005, 0);
  const flare = arrive + 0.0001;
  const settle = Math.min(arrive + 0.06, LOOP_END - 0.001);
  return `0;${before};${flare};${settle};${LOOP_END};1`;
}

/** keyTimes for a constellation segment drawing itself between leaving and arriving. */
export function segmentKeyTimes(leave: number, arrive: number): string {
  return `0;${leave};${arrive};${LOOP_END};1`;
}

export const TIMELINE = buildTimeline(STOPS);
export const PATH = constellationPath(STOPS);
export const NORTH_STAR = STOPS[STOPS.length - 1];

/** SMIL duration shared by every animation in the loop. */
export const LOOP_DUR = `${TIMELINE.duration}s`;
