/** Hand-drawn style line illustrations for the story chapters (decorative). */

const stroke = "stroke-ink-300";
const common = {
  fill: "none",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

function TestDriveArt() {
  return (
    <>
      <path
        d="M10 100 C 50 80, 70 110, 110 90 S 160 60, 170 70"
        className="stroke-ink-700"
        strokeDasharray="6 8"
        {...common}
      />
      <g transform="translate(62 52)">
        <path d="M6 30 h60 v-10 l-10 -14 h-34 l-12 14 z" className={stroke} {...common} />
        <path d="M24 8 v12 M44 8 v12" className={stroke} {...common} />
        <circle
          cx="20"
          cy="32"
          r="7"
          className="fill-marigold-400 stroke-ink-300"
          strokeWidth="2"
        />
        <circle
          cx="54"
          cy="32"
          r="7"
          className="fill-marigold-400 stroke-ink-300"
          strokeWidth="2"
        />
      </g>
      <path
        d="M150 30 l6 -6 l6 6 l-6 6 z"
        className="fill-marigold-300 stroke-ink-300"
        strokeWidth="1.5"
      />
    </>
  );
}

function FuturesArt() {
  return (
    <>
      <path d="M90 112 V70 C 90 50, 60 40, 40 22" className={stroke} {...common} />
      <path d="M90 70 C 90 50, 120 40, 140 22" className="stroke-brand-400" {...common} />
      <g transform="translate(20 8)">
        <rect
          width="48"
          height="18"
          rx="3"
          className="fill-surface stroke-ink-300"
          strokeWidth="2"
        />
        <text x="24" y="13" textAnchor="middle" fontSize="10" className="fill-ink-300 font-mono">
          MBBS
        </text>
      </g>
      <g transform="translate(116 8)">
        <rect
          width="48"
          height="18"
          rx="3"
          className="fill-brand-900 stroke-brand-400"
          strokeWidth="2"
        />
        <text x="24" y="13" textAnchor="middle" fontSize="10" className="fill-brand-300 font-mono">
          B.Des
        </text>
      </g>
      <circle cx="90" cy="112" r="5" className="fill-marigold-400" />
    </>
  );
}

function RouteArt() {
  return (
    <>
      <path d="M20 100 C 60 100, 60 60, 90 60" className={stroke} {...common} />
      <path
        d="M90 60 C 120 60, 110 20, 150 24"
        className="stroke-ink-700"
        strokeDasharray="5 7"
        {...common}
      />
      <path
        d="M90 60 C 130 70, 150 60, 150 24"
        className="stroke-marigold-500"
        {...common}
        strokeWidth={3}
      />
      <path d="M90 60 l-6 -4 m6 4 l-4 6" className="stroke-rose-300" {...common} />
      <path
        d="M150 4c-6 0-11 4.6-11 10.4C139 22 150 34 150 34s11-12 11-19.6C161 8.6 156 4 150 4z"
        className="fill-brand-500"
      />
      <circle cx="150" cy="14" r="3.5" className="fill-marigold-300" />
      <circle cx="20" cy="100" r="5" className="fill-surface stroke-ink-300" strokeWidth="2" />
    </>
  );
}

function ProofArt() {
  return (
    <>
      <rect
        x="18"
        y="22"
        width="110"
        height="80"
        rx="8"
        className="fill-surface stroke-ink-300"
        strokeWidth="2"
      />
      <path d="M18 38 h110" className={stroke} {...common} />
      <path
        d="M44 58 l-10 10 l10 10 M70 58 l10 10 l-10 10 M62 54 l-8 28"
        className="stroke-brand-400"
        {...common}
      />
      <g transform="translate(124 72) rotate(-14)">
        <circle r="26" className="fill-paper stroke-brand-400" strokeWidth="3" />
        <circle r="20" className="stroke-brand-400" strokeDasharray="3 3" {...common} />
        <path d="M-8 0 l5 6 l11 -12" className="stroke-brand-400" {...common} strokeWidth={3} />
      </g>
    </>
  );
}

function GapArt() {
  return (
    <>
      <g transform="translate(30 20)">
        <circle cx="40" cy="45" r="38" className="stroke-ink-700" {...common} />
        <circle cx="40" cy="45" r="25" className="stroke-ink-600" {...common} />
        <circle
          cx="40"
          cy="45"
          r="11"
          className="fill-marigold-400 stroke-ink-300"
          strokeWidth="2"
        />
      </g>
      <path d="M150 20 L 74 63" className="stroke-brand-400" {...common} strokeWidth={3} />
      <path
        d="M150 20 l10 -2 l-4 10 z M150 20 l2 -10 l6 8"
        className="fill-brand-500 stroke-brand-400"
        strokeWidth="1.5"
      />
      <text x="128" y="108" fontSize="11" className="fill-ink-400 font-mono">
        offer
      </text>
    </>
  );
}

function ResumeArt() {
  return (
    <>
      <rect
        x="34"
        y="8"
        width="84"
        height="104"
        rx="6"
        className="fill-surface stroke-ink-300"
        strokeWidth="2"
      />
      <circle cx="54" cy="30" r="9" className="fill-marigold-300" />
      <path d="M70 26 h34 M70 34 h22" className={stroke} {...common} />
      <path d="M46 56 h60 M46 68 h52 M46 80 h56 M46 92 h40" className={stroke} {...common} />
      <g transform="translate(134 84) rotate(10)">
        <circle r="18" className="fill-paper stroke-brand-400" strokeWidth="3" />
        <path d="M-6 0 l4 5 l8 -9" className="stroke-brand-400" {...common} strokeWidth={3} />
      </g>
    </>
  );
}

function InterviewArt() {
  return (
    <>
      <path
        d="M16 20 h78 a8 8 0 0 1 8 8 v30 a8 8 0 0 1 -8 8 h-52 l-14 12 v-12 h-12 a8 8 0 0 1 -8 -8 v-30 a8 8 0 0 1 8 -8 z"
        className="fill-surface stroke-ink-300"
        strokeWidth="2"
      />
      <path d="M28 36 h56 M28 48 h40" className={stroke} {...common} />
      <path
        d="M164 56 h-62 a8 8 0 0 0 -8 8 v26 a8 8 0 0 0 8 8 h40 l12 10 v-10 h10 a8 8 0 0 0 8 -8 v-26 a8 8 0 0 0 -8 -8 z"
        className="fill-brand-500/20 stroke-brand-400"
        strokeWidth="2"
      />
      <text x="114" y="84" fontSize="13" className="fill-brand-300 font-mono">
        8/10
      </text>
    </>
  );
}

const ART: Record<string, () => React.JSX.Element> = {
  "01": TestDriveArt,
  "02": FuturesArt,
  "03": RouteArt,
  "04": ProofArt,
  "05": GapArt,
  "06": ResumeArt,
  "07": InterviewArt,
};

/** Renders the illustration for a chapter number ("01"–"07"). */
export function ChapterArt({ chapter }: { chapter: string }) {
  const Art = ART[chapter];
  if (!Art) return null;
  return (
    <svg viewBox="0 0 180 120" className="h-auto w-full max-w-[11rem]" aria-hidden="true">
      <Art />
    </svg>
  );
}
