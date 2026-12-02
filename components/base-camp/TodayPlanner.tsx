"use client";

import Link from "next/link";
import { Clock, LoaderCircle, Sparkles } from "lucide-react";
import { Alert, Button, Card, CardContent, CardHeader, CardTitle } from "@/components/ui";
import { TIME_BUDGETS, type TodayPlan } from "@/lib/features/base-camp/schemas";
import { CHAPTERS } from "@/lib/journey";
import type { TodayPlanState } from "./useTodayPlan";

const budgetLabel = (m: number) => (m < 60 ? `${m} min` : `${m / 60} hr`);

function BudgetPicker({ planner }: { planner: TodayPlanState }) {
  return (
    <fieldset>
      <legend className="text-sm text-ink-300">How much time do you have today?</legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {TIME_BUDGETS.map((m) => (
          <button
            key={m}
            type="button"
            aria-pressed={planner.minutes === m}
            onClick={() => planner.setMinutes(m)}
            className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 ${
              planner.minutes === m
                ? "border-brand-400 bg-brand-500/20 text-brand-100"
                : "border-ink-700 text-ink-200 hover:border-ink-500"
            }`}
          >
            {budgetLabel(m)}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function PlanList({ plan }: { plan: TodayPlan }) {
  return (
    <div className="space-y-3" aria-live="polite">
      <p className="text-sm font-semibold text-ink-100">{plan.focus}</p>
      <ol className="space-y-2">
        {plan.tasks.map((task, i) => (
          <li key={`${i}-${task.title}`} className="rounded-xl border border-ink-800 p-3">
            <div className="flex items-start justify-between gap-3">
              <p className="text-sm font-medium text-ink-100">{task.title}</p>
              <span className="flex shrink-0 items-center gap-1 font-mono text-xs text-ink-400">
                <Clock className="h-3 w-3" aria-hidden="true" />
                {task.minutes} min
              </span>
            </div>
            <p className="mt-1 text-xs text-ink-400">{task.why}</p>
            <Link
              href={task.href}
              className="mt-2 inline-block rounded text-xs font-medium text-brand-300 underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
            >
              Open {CHAPTERS.find((c) => c.href === task.href)?.label ?? "chapter"}
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** "I have X minutes today": Planner turns the time into a short plan. */
export function TodayPlanner({ planner }: { planner: TodayPlanState }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Plan my day</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <BudgetPicker planner={planner} />
        <Button type="button" onClick={() => void planner.plan()} disabled={planner.loading}>
          {planner.loading ? (
            <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          )}
          {planner.loading ? "Planning…" : `Plan my ${budgetLabel(planner.minutes)}`}
        </Button>
        {planner.error ? <Alert title="Could not plan today">{planner.error}</Alert> : null}
        {planner.result ? <PlanList plan={planner.result} /> : null}
      </CardContent>
    </Card>
  );
}
