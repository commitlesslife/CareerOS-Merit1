import { Badge } from "@/components/ui";
import { sessionScore, type InterviewSession } from "@/lib/features/interview/records";
import { scoreTone } from "@/lib/features/interview/session";

const DATE_FORMAT = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short" });

/** Earlier mock interviews, so the student can see their scores improve over time. */
export function PastSessions({ sessions }: { sessions: InterviewSession[] }) {
  if (sessions.length === 0) return null;
  return (
    <section aria-labelledby="past-interviews" className="space-y-2">
      <h3 id="past-interviews" className="text-sm font-semibold text-ink-100">
        Earlier mock interviews
      </h3>
      <ul className="space-y-2">
        {sessions.slice(0, 5).map((s) => (
          <li
            key={s.id}
            className="flex items-center justify-between gap-3 rounded-xl border border-ink-800 p-3 text-sm"
          >
            <span className="text-ink-200">
              {s.targetRole} · {DATE_FORMAT.format(new Date(s.createdAt))}
            </span>
            <Badge variant={scoreTone(sessionScore(s))}>{sessionScore(s)}/10</Badge>
          </li>
        ))}
      </ul>
    </section>
  );
}
