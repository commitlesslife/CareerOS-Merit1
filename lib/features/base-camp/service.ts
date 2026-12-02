import "server-only";
import { generateJSON } from "@/lib/gemini";
import { buildTodayPlanPrompt, TODAY_PLAN_SYSTEM } from "./prompts";
import {
  TodayPlanSchema,
  type TodayPlan,
  type TodayPlanRequest,
  type TodayPlanResponse,
} from "./schemas";

/**
 * Keeps tasks in order while they fit the budget, so the plan never asks for more
 * time than the student has. The first task always stays, trimmed if needed.
 */
export function fitToBudget(plan: TodayPlan, budget: number): TodayPlan {
  const [first, ...rest] = plan.tasks;
  if (!first) return plan;
  const kept = [{ ...first, minutes: Math.min(first.minutes, budget) }];
  let used = kept[0]?.minutes ?? 0;
  for (const task of rest) {
    if (used + task.minutes > budget) continue;
    kept.push(task);
    used += task.minutes;
  }
  return { ...plan, tasks: kept };
}

/** Plans today's work for the time the student has. */
export async function planToday(req: TodayPlanRequest): Promise<TodayPlanResponse> {
  const plan = await generateJSON(buildTodayPlanPrompt(req), TodayPlanSchema, {
    systemInstruction: TODAY_PLAN_SYSTEM,
  });
  return { ok: true, plan: fitToBudget(plan, req.minutes) };
}
