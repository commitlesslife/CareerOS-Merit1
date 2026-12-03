import { LocalTime } from "@/components/ui";
import type { WeeklyPlan } from "@/lib/types";

export interface WeeklyPlanCardProps {
  plan: WeeklyPlan | undefined;
  onToggle: (taskId: string) => void;
}

/** This week's tasks from the Planner as an accessible checklist. */
export function WeeklyPlanCard({ plan, onToggle }: WeeklyPlanCardProps) {
  if (!plan) {
    return <p className="text-sm text-ink-400">Run a cycle to get this week&apos;s plan.</p>;
  }
  const done = plan.tasks.filter((t) => t.done).length;
  return (
    <div className="space-y-3">
      <p className="text-sm text-ink-200">
        <strong className="text-brand-200">Focus:</strong> {plan.focus}
      </p>
      <p className="text-xs text-ink-400">
        {done} of {plan.tasks.length} done · week of{" "}
        <LocalTime iso={plan.weekOf} format={(d) => d.toLocaleDateString("en-IN")} />
      </p>
      <ul className="space-y-1">
        {plan.tasks.map((t) => (
          <li key={t.id}>
            <label className="flex cursor-pointer items-start gap-3 rounded-xl p-2 text-sm hover:bg-ink-900/60">
              <input
                type="checkbox"
                checked={t.done}
                onChange={() => onToggle(t.id)}
                className="mt-0.5 h-4 w-4 accent-brand-500"
              />
              <span className={t.done ? "text-ink-400 line-through" : "text-ink-100"}>
                {t.title}
              </span>
            </label>
          </li>
        ))}
      </ul>
    </div>
  );
}
