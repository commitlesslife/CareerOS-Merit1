const CAREERS = [
  "ER Doctor",
  "UX Designer",
  "Chartered Accountant",
  "Data Scientist",
  "Medical Illustrator",
  "Civil Engineer",
  "Lawyer",
  "Biotech Researcher",
  "Software Engineer",
  "Product Manager",
];

/** A slow ribbon of careers students can test-drive (decorative, pauses on hover). */
export function CareerRibbon() {
  const items = [...CAREERS, ...CAREERS];
  return (
    <div
      aria-hidden="true"
      className="group relative overflow-hidden border-y border-ink-800 bg-ink-100 py-4 text-ink-950"
    >
      <div className="animate-marquee flex w-max gap-8 group-hover:[animation-play-state:paused]">
        {items.map((career, i) => (
          <span
            key={`${career}-${i}`}
            className="flex items-center gap-8 font-display text-2xl whitespace-nowrap italic"
          >
            {career}
            <span className="text-base text-marigold-400 not-italic">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}
