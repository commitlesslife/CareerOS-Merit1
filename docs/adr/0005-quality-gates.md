# ADR 0005: Quality is enforced by CI, not by review alone

- Status: Accepted
- Date: 2026-12-03

## Context

A first assessment of the project scored code quality lowest of six areas. Most of what lowers
code quality (large files, deep nesting, unused code, drifting formatting, untested modules) can
be measured, so it can be blocked automatically.

## Decision

CI fails on any of:

- ESLint errors or warnings, including complexity 10, nesting depth 3, 4 parameters, 80 lines per
  function and 250 lines per file.
- Formatting drift (Prettier) and TypeScript errors with `strict` plus `noUnusedLocals`,
  `noUnusedParameters`, `noImplicitOverride` and `noFallthroughCasesInSwitch`.
- A failing Vitest test, or `lib/` coverage under 90% of statements, lines and functions, or 80%
  of branches.
- A failing production build.

A separate workflow runs the Playwright browser tests, including axe accessibility checks with
colour contrast, on every push.

## Consequences

- Every file stays small enough to read in one sitting; the largest is demo data.
- Coverage can only go up; new logic arrives with tests.
- `noUncheckedIndexedAccess` is not enabled yet: it reports 116 sites that need narrowing, a
  separate migration.
