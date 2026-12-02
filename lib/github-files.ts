/** GitHub username rules: alphanumeric or single hyphens, max 39 chars. */
export const GITHUB_USERNAME_PATTERN = /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$/;
/** GitHub repository name rules (conservative). */
export const GITHUB_REPO_PATTERN = /^[a-zA-Z0-9._-]{1,100}$/;

/** A file entry from a repository tree. */
export interface RepoTreeEntry {
  path: string;
  size: number;
}

const SOURCE_EXTENSIONS = [
  ".ts",
  ".tsx",
  ".js",
  ".jsx",
  ".py",
  ".java",
  ".kt",
  ".go",
  ".rs",
  ".cpp",
  ".c",
  ".cs",
  ".dart",
  ".swift",
  ".rb",
  ".php",
];

const IGNORED_SEGMENTS = [
  "node_modules/",
  "dist/",
  "build/",
  ".next/",
  "vendor/",
  "coverage/",
  "__pycache__/",
  ".venv/",
  "venv/",
  "migrations/",
];

const IGNORED_FILE = /(\.min\.|\.d\.ts$|\.config\.|\.test\.|\.spec\.|setupTests|serviceWorker)/i;
const PREFERRED_DIRS = /^(src|app|lib|server|api|backend|core|components|pages)\//i;
const MIN_BYTES = 300;
const MAX_BYTES = 40_000;

function isSourceFile(path: string): boolean {
  const lower = path.toLowerCase();
  return SOURCE_EXTENSIONS.some((ext) => lower.endsWith(ext));
}

/**
 * Chooses which files to send to the AI auditor: the README plus up to
 * `maxSourceFiles` substantial, hand-written source files, preferring core
 * directories and mid-sized files (most signal per byte).
 */
export function selectAuditFiles(entries: RepoTreeEntry[], maxSourceFiles = 4): string[] {
  const readme = entries.find((e) => /^readme\.md$/i.test(e.path));

  const candidates = entries
    .filter((e) => isSourceFile(e.path))
    .filter((e) => !IGNORED_SEGMENTS.some((seg) => e.path.toLowerCase().includes(seg)))
    .filter((e) => !IGNORED_FILE.test(e.path))
    .filter((e) => e.size >= MIN_BYTES && e.size <= MAX_BYTES)
    .map((e) => {
      let score = 0;
      if (PREFERRED_DIRS.test(e.path)) score += 3;
      if (e.size >= 1_500 && e.size <= 12_000) score += 2;
      score -= e.path.split("/").length * 0.25;
      return { path: e.path, score };
    })
    .sort((a, b) => b.score - a.score || a.path.localeCompare(b.path))
    .slice(0, maxSourceFiles)
    .map((c) => c.path);

  return readme ? [readme.path, ...candidates] : candidates;
}

/**
 * Returns the snippet only if its first meaningful line really appears in the
 * source, so the UI never shows code the AI invented.
 */
export function verifySnippet(snippet: string, source: string): string {
  const firstLine = snippet
    .split("\n")
    .map((l) => l.trim())
    .find((l) => l.length >= 6);
  if (!firstLine) return "";
  return source.includes(firstLine) ? snippet.trim() : "";
}
