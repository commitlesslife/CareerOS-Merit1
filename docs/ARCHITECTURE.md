# CareerOS architecture

How the code is organised, why, and how to add to it without making it worse. The
README explains what CareerOS does; this file is for the people changing it.

## Principles

1. **The student owns their data.** The profile lives in the browser (`lib/store.tsx`).
   The server is stateless: every API call sends what it needs and gets a result back.
   Sign-in and cloud sync (Firebase) are optional and never required to use the app.
2. **AI proposes, the student decides.** Agents can suggest roadmap changes, opportunities
   and applications, but anything consequential becomes a pending approval
   (`lib/features/agent/approvals.ts`).
3. **Deterministic first, AI where it adds judgement.** Matching, scoring, readiness,
   course picks and the interest quiz are plain functions with reasons attached, so they
   are testable, explainable and free. Gemini is used for language, simulation and
   judgement: test drives, futures, roadmaps, gap reports, interviews and the agents.
4. **Validate at every boundary.** Zod schemas describe every request, every AI response
   and the stored profile. Nothing crosses a boundary unchecked.
5. **Small units.** ESLint fails the build on functions over 80 lines, files over 250
   lines, complexity over 10, nesting deeper than 3, more than 4 parameters and nested
   ternaries (`eslint.config.mjs`). CI rejects any warning.

## Layers

```
app/                     Next.js App Router: pages and thin API routes
  <chapter>/page.tsx     one page per chapter, composed from components
  api/<feature>/route.ts thin: withApi(RequestSchema, service), most in one line
components/
  <feature>/             screens and cards for one feature, plus use<Feature> hooks
  ui/                    shared primitives (Button, Card, Badge, Progress, Alert…)
  shell/                 app frame: route rail, mobile nav, demo banner
lib/
  features/<feature>/    the feature's logic (see below)
  agents/                the agent team: orchestrator, agents, tools
  gemini.ts, gemini/     the only code that talks to Gemini
  api.ts                 withApi: rate limit, body cap, validation, error shape
  schemas.ts, types.ts   the profile model and shared types
  store.tsx              the local-first profile store
  journey.ts             chapters and the order a student moves through them
  career-areas.ts        the problem statement's eight areas, mapped to chapters
data/knowledge/          curated catalog: streams, exams, careers, opportunities, courses
tests/                   Vitest unit, component and route tests
```

## A feature, end to end

Every AI feature has the same five parts, so once you have read one you can read them all.
Base Camp's "Plan my day" is a small example:

| Part     | File                                                       | Job                                                          |
| -------- | ---------------------------------------------------------- | ------------------------------------------------------------ |
| Schemas  | `lib/features/base-camp/schemas.ts`                        | Zod for the request and for the model's answer               |
| Prompts  | `lib/features/base-camp/prompts.ts`                        | System instruction and prompt builder; student text fenced   |
| Service  | `lib/features/base-camp/service.ts`                        | Calls `generateJSON`, then enforces rules the model can miss |
| Route    | `app/api/today-plan/route.ts`                              | `withApi(TodayPlanRequestSchema, planToday)`, nothing else   |
| Hook, UI | `components/base-camp/useTodayPlan.ts`, `TodayPlanner.tsx` | Request state in the hook; the component only renders        |

Services are `server-only`. They never trust the model: `generateJSON` asks Gemini for
JSON that matches the Zod schema, validates it, retries once with the error, and falls back
through a chain of models (`GEMINI_MODELS`). Student-written text is wrapped with `asData`
(`lib/ai-helpers.ts`) so it is treated as data, not instructions.

## The request pipeline (`lib/api.ts`)

`withApi(schema, handler, options)` runs the same steps for every route, in order:

1. Rate limit by client IP, before the body is read.
2. Reject bodies over the size cap (256 KB by default; 3 MB for resume PDFs).
3. Parse JSON and validate it against the schema; the first failing field comes back as a 400.
4. Run the handler. User-facing errors keep their message; an unavailable model becomes a
   503; anything else is logged and returned as a generic 500, so internals never leak.

Every failure has the shape `{ ok: false, error }`, so the client handles one format
(`lib/client/http.ts`). The one GET route, `/api/firebase-config`, returns public settings and
needs no body, so it does not use `withApi`.

## The agent team (`lib/agents`)

Every agent (Explorer, Planner, Scout, Advocate, Verifier, the interview Coach and the
Career Agent that coordinates them) is defined once in `lib/agents/team.ts`. Feature prompts
start from that identity with `agentInstruction(agent, task)`, so an agent is the same in its
chapter, in the weekly cycle and in the activity feed.

The Career Agent chat (`lib/agents/orchestrator.ts`) runs Gemini function calling with a typed
registry of tools (`lib/agents/tools`); each tool validates its own arguments with Zod, and a
misspelt tool name fails to compile. The chat prompt carries pre-fetched context and the last
few messages. Tool calls that would change something important create a pending approval
instead of acting.

The weekly cycle (`lib/features/agent/cycle.ts`; each step in `cycle-steps.ts`, prompts in
`prompts.ts`) runs Planner →
Scout → Planner → Advocate. Steps that do not depend on each other run in parallel; each keeps
its own event list, so the activity feed still reads in step order.

## Profile data and demos

The profile is one Zod-validated object in `localStorage`. Changes go through the store:
`updateProfile(change)` and `recordActivity(events, change)`, where `change` may be a function of
the profile at save time, so a save after an `await` never overwrites newer data. Fields added after launch have
defaults, so older saved profiles still load. A damaged profile falls back to an empty one
instead of crashing. Demo students share the same slot, so opening a demo first sets the
student's own profile aside (`lib/demo-session.ts`) and "Back to my profile" restores it
exactly.

## Efficiency and accessibility in practice

**Efficiency and reliability**

- A Gemini **model fallback chain** with a shared **circuit breaker** (`ModelHealth`). An
  overloaded model (429/503) or a missing one (404) is skipped for 60 s across requests, and
  failover is immediate while other models remain. Search grounding has its own breaker because
  it has its own quota.
- 30 s per-call timeouts. Low "thinking" for the multi-step tool loop. Chat context is
  pre-fetched so most answers take a single model call.
- Feature routes receive a **compact profile brief**, not the whole profile; only the agent chat
  and weekly cycle take the full profile, because their tools change it. In-flight guards stop
  duplicate submits, and requests abort on unmount. One Gemini client is reused per key.
- The Firebase SDK is loaded lazily, only for students who sign in, so it costs nothing for
  everyone else. Base Camp's summary is computed locally from the profile with no network call.

**Accessibility (WCAG 2.1 AA)**

- Skip link, landmarks, one `h1` per page, and labelled inputs and pick-lists throughout. Icon-only
  buttons have `aria-label`s.
- `aria-live` regions for AI results, onboarding step changes, the agent feed and the chat log.
  `role="alert"` for errors, and an error summary before a blocked onboarding step.
- Full keyboard support with native buttons and links, `aria-pressed` toggles, `aria-current` on
  the route and step progress, and visible focus rings. The Ask CareerOS panel moves focus into the
  chat when it opens and back to its button on Escape, and each onboarding step moves focus to its
  heading.
- Every progress bar is a labelled `progressbar`; times and dates render in the reader's own locale.
- Colour tokens are chosen for ≥ 4.5:1 text contrast. Motion uses a small set of named easings and
  durations, and `prefers-reduced-motion` turns it all off.
- `<html lang>` follows the student's language, and print styles are provided for the parent brief
  and the resume.

## Adding a feature

1. Write the schemas, then a test for the logic you can test without the model.
2. Add the prompt and service under `lib/features/<feature>/`.
3. Add a one-line route with `withApi`.
4. Add a `use<Feature>` hook and small components; keep request state out of markup.
5. If the student will see it as a step in the journey, add it to `lib/journey.ts` and
   map it to its area in `lib/career-areas.ts`.
6. Run `npm run check`: lint, types, tests with coverage, and a production build.

## Quality gates

| Gate   | Command                 | Fails on                                                    |
| ------ | ----------------------- | ----------------------------------------------------------- |
| Lint   | `npm run lint`          | Any ESLint error or warning, including the size limits      |
| Format | `npm run format:check`  | Any file Prettier would change                              |
| Types  | `npm run typecheck`     | Any TypeScript error (strict mode)                          |
| Tests  | `npm run test:coverage` | A failing test, or `lib/` coverage under 90% (branches 80%) |
| Build  | `npm run build`         | Any build error                                             |

CI (`.github/workflows/ci.yml`) runs all of these on every push and pull request. A second
workflow (`.github/workflows/e2e.yml`) builds the app and runs the Playwright browser tests,
axe included, on desktop and a phone viewport.
