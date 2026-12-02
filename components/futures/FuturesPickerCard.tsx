import { GitBranch, LoaderCircle } from "lucide-react";
import { PathPicker } from "@/components/futures/PathPicker";
import {
  Alert,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui";
import { MIN_PATHS } from "@/lib/features/futures/schemas";

export interface FuturesPickerCardProps {
  suggestions: string[];
  selected: string[];
  loading: boolean;
  error: string | null;
  onSelectedChange: (paths: string[]) => void;
  onCompare: () => void;
}

function compareLabel(loading: boolean, selectedCount: number): string {
  if (loading) return "Simulating your futures…";
  const count = selectedCount >= MIN_PATHS ? `${selectedCount} ` : "";
  return `Compare ${count}futures`;
}

/** Lets the student pick 2–3 career paths and ask the Planner to simulate them. */
export function FuturesPickerCard({
  suggestions,
  selected,
  loading,
  error,
  onSelectedChange,
  onCompare,
}: FuturesPickerCardProps) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2 text-brand-300">
          <GitBranch className="h-5 w-5" aria-hidden="true" />
          <CardTitle>Which futures do you want to see?</CardTitle>
        </div>
        <CardDescription>
          The Planner agent simulates each path: exams, cost, years to first salary, risk and a day
          in your life at 25 — grounded in our curated Indian education knowledge base.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <PathPicker
          suggestions={suggestions}
          selected={selected}
          onChange={onSelectedChange}
          disabled={loading}
        />
        <Button onClick={onCompare} disabled={loading || selected.length < MIN_PATHS}>
          {loading ? <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
          {compareLabel(loading, selected.length)}
        </Button>
        {error ? <Alert>{error}</Alert> : null}
      </CardContent>
    </Card>
  );
}
