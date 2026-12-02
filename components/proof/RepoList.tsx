import { ExternalLink, Star } from "lucide-react";
import type { RepoListItem } from "@/lib/features/proof/schemas";
import { isSafeHttpsUrl } from "@/lib/url";

export interface RepoListProps {
  repos: RepoListItem[];
  selected: string | null;
  disabled: boolean;
  onSelect: (name: string) => void;
}

/** Selectable list of a user's public repositories. */
export function RepoList({ repos, selected, disabled, onSelect }: RepoListProps) {
  if (repos.length === 0) {
    return <p className="text-sm text-ink-300">No public, non-fork repositories found.</p>;
  }
  return (
    <fieldset>
      <legend className="text-sm font-medium text-ink-200">Choose a repository to verify</legend>
      <ul className="mt-2 grid gap-3 md:grid-cols-2">
        {repos.map((repo) => {
          const active = selected === repo.name;
          return (
            <li
              key={repo.name}
              className={`rounded-xl border p-4 ${
                active ? "border-brand-400 bg-brand-500/10" : "border-ink-800 bg-surface"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <button
                  type="button"
                  aria-pressed={active}
                  disabled={disabled}
                  onClick={() => onSelect(repo.name)}
                  className="text-left text-sm font-semibold text-ink-100 hover:text-brand-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 disabled:opacity-50 cursor-pointer"
                >
                  {repo.name}
                </button>
                {isSafeHttpsUrl(repo.htmlUrl) ? (
                  <a
                    href={repo.htmlUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Open ${repo.name} on GitHub (new tab)`}
                    className="text-ink-400 hover:text-ink-100"
                  >
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </a>
                ) : null}
              </div>
              {repo.description ? (
                <p className="mt-1 line-clamp-2 text-xs text-ink-300">{repo.description}</p>
              ) : null}
              <p className="mt-2 flex items-center gap-3 text-xs text-ink-400">
                {repo.language ? <span>{repo.language}</span> : null}
                <span className="inline-flex items-center gap-1">
                  <Star className="h-3 w-3" aria-hidden="true" />
                  {repo.stars}
                </span>
                <span>Updated {new Date(repo.pushedAt).toLocaleDateString("en-IN")}</span>
              </p>
            </li>
          );
        })}
      </ul>
    </fieldset>
  );
}
