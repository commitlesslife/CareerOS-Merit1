import type { Opportunity, PendingApproval, WeeklyPlan } from "@/lib/types";

/** Builds the plain-text Telegram digest the Advocate sends after a cycle. */
export function buildDigest(input: {
  name: string;
  approvals: PendingApproval[];
  opportunities: Opportunity[];
  plan: WeeklyPlan;
}): string {
  const lines = [`🧭 CareerOS weekly check-in${input.name ? ` for ${input.name}` : ""}`, ""];

  if (input.approvals.length > 0) {
    lines.push("Waiting for your approval:");
    for (const a of input.approvals) lines.push(`• ${a.agent}: ${a.title}`);
    lines.push("");
  }

  if (input.opportunities.length > 0) {
    lines.push("Scout found:");
    for (const o of input.opportunities.slice(0, 3)) {
      const deadline = o.deadline === "Rolling" ? "rolling deadline" : `deadline ${o.deadline}`;
      lines.push(`• ${o.title} (${o.matchScore}% match, ${deadline})`);
    }
    lines.push("");
  }

  lines.push(`This week: ${input.plan.focus}`);
  input.plan.tasks.forEach((t, i) => lines.push(`${i + 1}. ${t.title}`));
  lines.push("", "Open CareerOS to approve or adjust — nothing happens without you.");
  return lines.join("\n");
}
