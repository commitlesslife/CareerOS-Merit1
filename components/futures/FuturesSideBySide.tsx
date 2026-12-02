import { FutureCard } from "@/components/futures/FutureCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui";
import type { FuturesInsight, ParallelFuture } from "@/lib/types";

export interface FuturesSideBySideProps {
  futures: ParallelFuture[];
  insight: FuturesInsight | undefined;
  chosenPath: string;
  onChoose: (future: ParallelFuture) => void;
}

function SharedSkills({ skills }: { skills: string[] }) {
  if (skills.length === 0) return null;
  return (
    <div>
      <h3 className="text-sm font-semibold text-brand-200">
        Merge plan — start these now, they help in every path
      </h3>
      <ul className="mt-2 flex flex-wrap gap-2">
        {skills.map((skill) => (
          <li key={skill} className="rounded-full bg-brand-500/15 px-3 py-1 text-sm text-brand-100">
            {skill}
          </li>
        ))}
      </ul>
    </div>
  );
}

function VerdictCard({ insight }: { insight: FuturesInsight }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Planner&apos;s verdict</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm leading-relaxed text-ink-200">{insight.verdict}</p>
        <SharedSkills skills={insight.sharedSkills} />
        <p className="text-sm text-ink-300">
          <strong className="text-ink-100">Switching later:</strong> {insight.switchNote}
        </p>
      </CardContent>
    </Card>
  );
}

/** The simulated futures in a grid, followed by the Planner's verdict and merge plan. */
export function FuturesSideBySide({
  futures,
  insight,
  chosenPath,
  onChoose,
}: FuturesSideBySideProps) {
  const columns = futures.length === 3 ? "lg:grid-cols-3" : "md:grid-cols-2";
  return (
    <section aria-labelledby="futures-heading" className="space-y-4">
      <h2 id="futures-heading" className="text-xl font-semibold text-ink-100">
        Your futures, side by side
      </h2>
      <div className={`grid gap-4 ${columns}`}>
        {futures.map((future) => (
          <FutureCard
            key={future.id}
            future={future}
            chosen={future.title === chosenPath}
            onChoose={() => onChoose(future)}
          />
        ))}
      </div>
      {insight ? <VerdictCard insight={insight} /> : null}
    </section>
  );
}
