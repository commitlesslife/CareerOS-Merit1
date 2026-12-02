import "server-only";
import { UserFacingError } from "./errors";
import {
  GITHUB_REPO_PATTERN,
  GITHUB_USERNAME_PATTERN,
  selectAuditFiles,
  type RepoTreeEntry,
} from "./github-files";

const GITHUB_API = "https://api.github.com";
const REQUEST_TIMEOUT_MS = 10_000;
const MAX_FILE_BYTES = 12_000;

export interface GitHubRepoSummary {
  name: string;
  description: string | null;
  language: string | null;
  stars: number;
  pushedAt: string;
  htmlUrl: string;
  defaultBranch: string;
}

export interface RepoFile {
  path: string;
  content: string;
}

export interface RepoSnapshot {
  owner: string;
  repo: string;
  description: string | null;
  language: string | null;
  files: RepoFile[];
}

function assertValidOwnerRepo(owner: string, repo?: string): void {
  if (!GITHUB_USERNAME_PATTERN.test(owner)) {
    throw new UserFacingError("That doesn't look like a valid GitHub username.");
  }
  if (repo !== undefined && (!GITHUB_REPO_PATTERN.test(repo) || repo === "." || repo === "..")) {
    throw new UserFacingError("That doesn't look like a valid repository name.");
  }
}

/** Calls the GitHub REST API (only api.github.com) with a timeout and friendly errors. */
async function githubFetch<T>(path: string): Promise<T> {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "CareerOS-ProofOfWork",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  const token = process.env.GITHUB_TOKEN?.trim();
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${GITHUB_API}${path}`, {
    headers,
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    cache: "no-store",
  });

  if (res.status === 404) throw new UserFacingError("GitHub user or repository not found.", 404);
  if (res.status === 403 || res.status === 429) {
    throw new UserFacingError("GitHub rate limit reached. Please try again in a few minutes.", 429);
  }
  if (!res.ok) throw new Error(`GitHub API error ${res.status} for ${path}`);
  return (await res.json()) as T;
}

interface RawRepo {
  name: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  pushed_at: string;
  html_url: string;
  default_branch: string;
  fork: boolean;
  archived: boolean;
}

/** Lists a user's most recently pushed public, non-fork repositories. */
export async function fetchPublicRepos(username: string): Promise<GitHubRepoSummary[]> {
  assertValidOwnerRepo(username);
  const repos = await githubFetch<RawRepo[]>(
    `/users/${encodeURIComponent(username)}/repos?sort=pushed&per_page=30&type=owner`
  );
  return repos
    .filter((r) => !r.fork && !r.archived)
    .slice(0, 12)
    .map((r) => ({
      name: r.name,
      description: r.description?.slice(0, 300) ?? null,
      language: r.language,
      stars: r.stargazers_count,
      pushedAt: r.pushed_at,
      htmlUrl: r.html_url,
      defaultBranch: r.default_branch,
    }));
}

interface RawTree {
  tree: { path: string; type: string; size?: number }[];
  truncated: boolean;
}

interface RawContent {
  content?: string;
  encoding?: string;
  size: number;
}

async function fetchFileContent(owner: string, repo: string, path: string): Promise<string> {
  const encodedPath = path.split("/").map(encodeURIComponent).join("/");
  const file = await githubFetch<RawContent>(
    `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/${encodedPath}`
  );
  if (file.encoding !== "base64" || !file.content) return "";
  return Buffer.from(file.content, "base64").toString("utf8").slice(0, MAX_FILE_BYTES);
}

/**
 * Downloads a bounded snapshot of a public repository: the README plus the
 * most informative source files, capped in count and size.
 */
export async function fetchRepoSnapshot(owner: string, repo: string): Promise<RepoSnapshot> {
  assertValidOwnerRepo(owner, repo);
  const base = `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`;
  const meta = await githubFetch<RawRepo>(base);
  const tree = await githubFetch<RawTree>(
    `${base}/git/trees/${encodeURIComponent(meta.default_branch)}?recursive=1`
  );

  const entries: RepoTreeEntry[] = tree.tree
    .filter((e) => e.type === "blob")
    .map((e) => ({ path: e.path, size: e.size ?? 0 }));
  const paths = selectAuditFiles(entries);
  if (paths.length === 0) {
    throw new UserFacingError("This repository has no source files we can audit yet.", 422);
  }

  const contents = await Promise.all(paths.map((p) => fetchFileContent(owner, repo, p)));
  const files = paths
    .map((path, i) => ({ path, content: contents[i] }))
    .filter((f) => f.content.trim().length > 0);

  return { owner, repo, description: meta.description, language: meta.language, files };
}
