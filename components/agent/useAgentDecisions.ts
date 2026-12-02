"use client";

import { makeEvent } from "@/lib/client/activity";
import { resolveApproval } from "@/lib/features/agent/approvals";
import { useProfile } from "@/lib/store";

/** Student-side actions in Agent HQ: approve or decline proposals, tick tasks, link Telegram. */
export function useAgentDecisions() {
  const { profile, updateProfile } = useProfile();

  const decide = (id: string, approve: boolean) => {
    const changes = resolveApproval(profile, id, approve ? "approved" : "rejected");
    if (!changes) return;
    const approval = profile.pendingApprovals.find((a) => a.id === id);
    updateProfile({
      ...changes,
      activityLog: [
        makeEvent(
          approval?.agent ?? "Orchestrator",
          approve ? "Approved by student" : "Declined by student",
          approval?.title ?? ""
        ),
        ...profile.activityLog,
      ],
    });
  };

  const toggleTask = (taskId: string) => {
    const [current, ...rest] = profile.weeklyPlans;
    if (!current) return;
    const tasks = current.tasks.map((t) => (t.id === taskId ? { ...t, done: !t.done } : t));
    updateProfile({ weeklyPlans: [{ ...current, tasks }, ...rest] });
  };

  const linkTelegram = (chatId: string) =>
    updateProfile({
      telegramChatId: chatId,
      activityLog: [
        makeEvent("Advocate", "Telegram connected", "Weekly digests will be sent to your phone."),
        ...profile.activityLog,
      ],
    });

  const unlinkTelegram = () => updateProfile({ telegramChatId: "" });

  return { decide, toggleTask, linkTelegram, unlinkTelegram };
}
