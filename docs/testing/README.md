# How CareerOS is tested

Two suites, both run in CI on every push: **Vitest** for logic, routes and components (579
tests), and **Playwright** for the real app in a browser (34 tests on desktop and a phone).

## Commands

| Command                                   | What it runs                                                                                   |
| ----------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `npm test`                                | All Vitest tests once                                                                          |
| `npm run test:coverage`                   | The same, failing if `lib/` coverage drops below 90% (branches 80%)                            |
| `npm run test:e2e`                        | Playwright against a production build (run `npm run build` first; it starts the server itself) |
| `E2E_BASE_URL=https://… npm run test:e2e` | The same browser tests against a deployed app                                                  |
| `npm run openapi`                         | Regenerates `docs/api/openapi.json` from the route schemas                                     |
| `npm run check`                           | Lint, formatting, types, tests with coverage and a build, as CI does                           |

## What each kind of test covers

| Kind          | Where                                                                                                                                             | Covers                                                                                                                                                                 |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Unit          | `tests/*.test.ts`                                                                                                                                 | Deterministic rules: matching, readiness, course picks, the interest quiz, roadmap maths, approvals, plan budgets, date helpers, prompt builders and injection fencing |
| Service       | `tests/*.test.ts`                                                                                                                                 | Each AI service with Gemini mocked: what it sends, how it validates and post-processes the answer, the repair and 503 paths                                            |
| Route         | `api.test.ts`, `agentRoute.test.ts`, `resumeImportRoute.test.ts`, `testDriveRoute.test.ts`, `telegramSigning.test.ts`, `assistantWebhook.test.ts` | Real route handlers: validation, size and rate limits, error mapping, signed chat handles                                                                              |
| Contract      | `openapi.test.ts`                                                                                                                                 | The committed OpenAPI file matches the code, and every route is documented                                                                                             |
| Security      | `securityHeaders.test.ts`, `log.test.ts`, `url.test.ts`, `telegramSigning.test.ts`                                                                | CSP and headers, secret redaction, safe URLs, HMAC-signed Telegram handles                                                                                             |
| Component     | `tests/*.test.tsx` (jsdom)                                                                                                                        | Interactive UI: onboarding steps and focus, the quiz, Base Camp, Ask CareerOS, tracker, interview, resume, demo safety                                                 |
| Accessibility | `a11y.test.tsx`, `contrast.test.ts`, `tests/e2e/accessibility.spec.ts`                                                                            | axe on every chapter page in jsdom; every text colour measured against its background; axe with colour contrast in a real browser on twelve pages                      |
| End to end    | `tests/e2e/journey.spec.ts`                                                                                                                       | A new student through all four onboarding steps; demo marking; area labels and course picks; Ask CareerOS; the health endpoint                                         |

## What is mocked, and what is not covered

- **Gemini, GitHub, Telegram and Firebase are mocked** in Vitest, so tests are fast, free and
  repeatable. No browser test calls Gemini, so CI needs no API key.
- **Live model quality is not tested.** Tests check that answers are validated, repaired and
  post-processed correctly, not that the model's advice is good.
- **Google sign-in** is not automated: a full login needs a real Google account. It is checked by
  hand on each deployment, along with the Firebase settings.
- Coverage is measured and enforced on `lib/`, where the rules live. Screens are covered by
  component and browser tests rather than by a percentage.
