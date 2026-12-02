import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui";
import type { ParallelFuture } from "@/lib/types";
import {
  ChooseButton,
  FutureBadges,
  FutureFacts,
  FutureTimeline,
  ProsAndCons,
} from "./card/FutureCardParts";

export interface FutureCardProps {
  future: ParallelFuture;
  chosen: boolean;
  onChoose: () => void;
}

/** One branch of the Parallel Futures comparison. */
export function FutureCard({ future, chosen, onChoose }: FutureCardProps) {
  return (
    <Card
      className={`flex h-full flex-col ${chosen ? "border-brand-400/70 ring-1 ring-brand-400/40" : ""}`}
    >
      <CardHeader>
        <FutureBadges future={future} chosen={chosen} />
        <CardTitle className="text-lg">{future.title}</CardTitle>
        <p className="text-sm text-ink-300">{future.streamOrDegree}</p>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-4">
        {future.fitReason ? <p className="text-sm text-ink-300">{future.fitReason}</p> : null}
        <FutureFacts future={future} />
        <FutureTimeline future={future} />
        <blockquote className="rounded-xl border-l-4 border-brand-400/60 bg-brand-500/5 p-3 text-sm italic text-ink-200">
          {future.dayInLifeAt25}
        </blockquote>
        <ProsAndCons future={future} />
        <ChooseButton title={future.title} chosen={chosen} onChoose={onChoose} />
      </CardContent>
    </Card>
  );
}
