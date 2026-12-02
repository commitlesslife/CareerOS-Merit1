import { ExternalLink } from "lucide-react";
import type { AgentCycleResponse } from "@/lib/features/agent/cycle-schemas";
import { isSafeHttpsUrl } from "@/lib/url";

export interface AgentLiveLeadsProps {
  result: AgentCycleResponse;
}

/** Links found by the optional live Google Search scan, shown after a cycle finishes. */
export function AgentLiveLeads({ result }: AgentLiveLeadsProps) {
  if (result.liveLeads.length === 0) return null;
  return (
    <section aria-labelledby="live-leads" className="space-y-2">
      <h3 id="live-leads" className="text-sm font-semibold text-ink-100">
        Live finds from Google Search
      </h3>
      {result.liveSummary ? (
        <p className="whitespace-pre-line text-sm text-ink-300">{result.liveSummary}</p>
      ) : null}
      <ul className="space-y-1">
        {result.liveLeads
          .filter((l) => isSafeHttpsUrl(l.uri))
          .map((l) => (
            <li key={l.uri}>
              <a
                href={l.uri}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-sm text-brand-300 hover:text-brand-200"
              >
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                {l.title}
                <span className="sr-only"> (opens in new tab)</span>
              </a>
            </li>
          ))}
      </ul>
    </section>
  );
}
