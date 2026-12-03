import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { UserFacingError } from "@/lib/errors";
import { fetchPublicRepos, fetchRepoSnapshot } from "@/lib/github";

const fetchMock = vi.fn<typeof fetch>();
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });

function repo(name: string, extra: Record<string, unknown> = {}) {
  return {
    name,
    description: `About ${name}`,
    language: "TypeScript",
    stargazers_count: 3,
    pushed_at: "2026-11-30T10:00:00Z",
    html_url: `https://github.com/kiran/${name}`,
    default_branch: "main",
    fork: false,
    archived: false,
    ...extra,
  };
}

const requestedUrl = (call = 0) => String(fetchMock.mock.calls[call]?.[0]);
const requestHeaders = (call = 0) =>
  (fetchMock.mock.calls[call]?.[1]?.headers ?? {}) as Record<string, string>;

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("fetchPublicRepos", () => {
  it("rejects an invalid username before calling GitHub", async () => {
    await expect(fetchPublicRepos("bad name!")).rejects.toBeInstanceOf(UserFacingError);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("keeps the student's own active repos, newest first, at most twelve", async () => {
    const repos = [
      repo("forked", { fork: true }),
      repo("old", { archived: true }),
      ...Array.from({ length: 14 }, (_, i) => repo(`project-${i}`)),
    ];
    fetchMock.mockResolvedValue(json(repos));

    const result = await fetchPublicRepos("kiran");

    expect(result).toHaveLength(12);
    expect(result.map((r) => r.name)).not.toContain("forked");
    expect(result.map((r) => r.name)).not.toContain("old");
    expect(result[0]).toEqual({
      name: "project-0",
      description: "About project-0",
      language: "TypeScript",
      stars: 3,
      pushedAt: "2026-11-30T10:00:00Z",
      htmlUrl: "https://github.com/kiran/project-0",
      defaultBranch: "main",
    });
    expect(requestedUrl()).toBe(
      "https://api.github.com/users/kiran/repos?sort=pushed&per_page=30&type=owner"
    );
  });

  it("sends the token only when one is configured", async () => {
    fetchMock.mockImplementation(async () => json([]));
    await fetchPublicRepos("kiran");
    expect(requestHeaders()).not.toHaveProperty("Authorization");

    vi.stubEnv("GITHUB_TOKEN", "ghp_test");
    await fetchPublicRepos("kiran");
    expect(requestHeaders(1).Authorization).toBe("Bearer ghp_test");
  });

  it("explains a missing user as a 404 the student can act on", async () => {
    fetchMock.mockResolvedValue(json({ message: "Not Found" }, 404));
    await expect(fetchPublicRepos("ghost")).rejects.toMatchObject({
      message: "GitHub user or repository not found.",
      status: 404,
    });
  });

  it.each([403, 429])("turns GitHub's %s into a friendly rate-limit message", async (status) => {
    fetchMock.mockResolvedValue(json({}, status));
    await expect(fetchPublicRepos("kiran")).rejects.toMatchObject({ status: 429 });
  });

  it("treats any other failure as an internal error, not a user message", async () => {
    fetchMock.mockResolvedValue(json({}, 500));
    const error = await fetchPublicRepos("kiran").catch((e: unknown) => e);
    expect(error).toBeInstanceOf(Error);
    expect(error).not.toBeInstanceOf(UserFacingError);
  });
});

describe("fetchRepoSnapshot", () => {
  const base64 = (text: string) => Buffer.from(text).toString("base64");

  it("rejects path tricks in the repository name", async () => {
    await expect(fetchRepoSnapshot("kiran", "..")).rejects.toBeInstanceOf(UserFacingError);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("downloads the README and source files from the default branch", async () => {
    fetchMock.mockImplementation(async (input) => {
      const url = String(input);
      if (url.endsWith("/repos/kiran/api")) return json(repo("api", { default_branch: "dev" }));
      if (url.includes("/git/trees/dev")) {
        return json({
          truncated: false,
          tree: [
            { path: "README.md", type: "blob", size: 100 },
            { path: "src/server.ts", type: "blob", size: 400 },
            { path: "src", type: "tree" },
          ],
        });
      }
      if (url.endsWith("/contents/README.md")) {
        return json({ encoding: "base64", content: base64("# API"), size: 5 });
      }
      return json({ encoding: "base64", content: base64("export const app = 1;"), size: 21 });
    });

    const snapshot = await fetchRepoSnapshot("kiran", "api");

    expect(snapshot).toMatchObject({ owner: "kiran", repo: "api", language: "TypeScript" });
    expect(snapshot.files).toEqual([
      { path: "README.md", content: "# API" },
      { path: "src/server.ts", content: "export const app = 1;" },
    ]);
  });

  it("says so when there is nothing to audit", async () => {
    fetchMock.mockImplementation(async (input) =>
      String(input).includes("/git/trees/")
        ? json({ truncated: false, tree: [{ path: "logo.png", type: "blob", size: 10 }] })
        : json(repo("art"))
    );
    await expect(fetchRepoSnapshot("kiran", "art")).rejects.toMatchObject({ status: 422 });
  });
});
