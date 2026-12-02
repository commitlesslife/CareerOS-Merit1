import { deadlineLabel } from "./pipeline";

/** One line of a deadline reminder. */
export interface ReminderItem {
  title: string;
  days: number;
}

/** Builds the Telegram text for upcoming application deadlines. */
export function formatDeadlineReminder(items: ReminderItem[]): string {
  if (items.length === 0)
    return "📅 No application deadlines in the next two weeks. Nice and calm.";
  const lines = items.map((i) => `• ${i.title}: ${deadlineLabel(i.days).toLowerCase()}`);
  return ["📅 CareerOS deadline check", ...lines, "", "Open CareerOS to update your tracker."].join(
    "\n"
  );
}
