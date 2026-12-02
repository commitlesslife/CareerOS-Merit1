import { describe, expect, it } from "vitest";
import {
  GITHUB_REPO_PATTERN,
  GITHUB_USERNAME_PATTERN,
  selectAuditFiles,
  verifySnippet,
  type RepoTreeEntry,
} from "@/lib/github-files";

const file = (path: string, size = 2_000): RepoTreeEntry => ({ path, size });

describe("selectAuditFiles", () => {
  it("puts the README first when present", () => {
    const result = selectAuditFiles([file("src/app.ts"), file("README.md", 100)]);

    expect(result).toEqual(["README.md", "src/app.ts"]);
  });

  it("returns only source files when there is no README", () => {
    expect(selectAuditFiles([file("src/app.ts")])).toEqual(["src/app.ts"]);
  });

  it.each([
    "node_modules/pkg/index.js",
    "dist/bundle.js",
    "public/app.min.js",
    "types/globals.d.ts",
    "src/app.test.ts",
    "vite.config.ts",
    "notes.txt",
  ])("excludes %s", (path) => {
    expect(selectAuditFiles([file(path)])).toEqual([]);
  });

  it("excludes files below 300 or above 40000 bytes and keeps the boundaries", () => {
    const result = selectAuditFiles([
      file("src/tiny.ts", 299),
      file("src/huge.ts", 40_001),
      file("src/min.ts", 300),
      file("src/max.ts", 40_000),
    ]);

    expect(result.sort()).toEqual(["src/max.ts", "src/min.ts"]);
  });

  it("prefers files in core directories over loose root files", () => {
    const result = selectAuditFiles([file("script.py"), file("src/core.py")], 1);

    expect(result).toEqual(["src/core.py"]);
  });

  it("caps the number of source files but never drops the README", () => {
    const entries = [
      file("README.md", 100),
      ...Array.from({ length: 10 }, (_, i) => file(`src/f${i}.ts`)),
    ];

    const result = selectAuditFiles(entries, 3);

    expect(result).toHaveLength(4);
    expect(result[0]).toBe("README.md");
  });
});

describe("verifySnippet", () => {
  const source = "export function add(a, b) {\n  return a + b;\n}\n";

  it("returns the trimmed snippet when its first meaningful line is in the source", () => {
    expect(verifySnippet("\n  export function add(a, b) {\n  return a + b;\n", source)).toBe(
      "export function add(a, b) {\n  return a + b;"
    );
  });

  it("returns an empty string for an invented snippet", () => {
    expect(verifySnippet("function multiply(a, b) {}", source)).toBe("");
  });

  it("returns an empty string for empty or too-short snippets", () => {
    expect(verifySnippet("", source)).toBe("");
    expect(verifySnippet("a;\n  }", source)).toBe("");
  });

  it("skips short leading lines when finding the first meaningful line", () => {
    expect(verifySnippet("{\nreturn a + b;", source)).toBe("{\nreturn a + b;");
  });
});

describe("GitHub name patterns", () => {
  it.each(["octocat", "a", "my-user-1", "A1"])("accepts username %s", (name) => {
    expect(GITHUB_USERNAME_PATTERN.test(name)).toBe(true);
  });

  it.each(["", "-lead", "trail-", "has space", "under_score", "a".repeat(40)])(
    "rejects username %j",
    (name) => {
      expect(GITHUB_USERNAME_PATTERN.test(name)).toBe(false);
    }
  );

  it.each(["repo", "my.repo_name-2"])("accepts repo %s", (name) => {
    expect(GITHUB_REPO_PATTERN.test(name)).toBe(true);
  });

  it.each(["", "a/b", "with space", "x".repeat(101)])("rejects repo %j", (name) => {
    expect(GITHUB_REPO_PATTERN.test(name)).toBe(false);
  });
});
