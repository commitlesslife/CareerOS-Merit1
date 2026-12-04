# CareerOS API

[`openapi.json`](openapi.json) is the OpenAPI 3.1 contract for every route under `app/api`.
It is **generated** from the same zod schemas the routes validate with (`lib/openapi.ts`), so
the document cannot describe a field the code does not accept.

- `tests/openapi.test.ts` fails if the committed file differs from what the code generates, or
  if a route exists in `app/api` without being documented (or the other way round).
- After changing a route or its schema, run `npm run openapi` to regenerate the file.

## Conventions

| Rule       | Detail                                                                                                          |
| ---------- | --------------------------------------------------------------------------------------------------------------- |
| Transport  | JSON over HTTPS; every POST takes `Content-Type: application/json`                                              |
| Success    | HTTP 200 with a body that has `ok: true` (text-to-speech returns `audio/wav`)                                   |
| Errors     | One shape for every failure: `{ "ok": false, "error": "message" }`                                              |
| Validation | zod, with bounded strings and arrays; the first failing field comes back as a 400                               |
| Limits     | Per-IP rate limit before the body is read (429 with `Retry-After`); 256 KB body cap, 3 MB for resume PDFs (413) |
| AI outages | 503 when every configured model is unavailable                                                                  |
| State      | None on the server; each request carries what it needs, usually a compact profile brief                         |

## Routes

| Method | Route                   | Purpose                                                           | Agent        |
| ------ | ----------------------- | ----------------------------------------------------------------- | ------------ |
| GET    | `/api/health`           | Liveness check                                                    |              |
| GET    | `/api/firebase-config`  | Public Firebase web config, or `enabled: false`                   |              |
| POST   | `/api/test-drive`       | Start, continue or evaluate a Career Test Drive                   | Explorer     |
| POST   | `/api/resume-import`    | Read a resume into onboarding answers                             | Explorer     |
| POST   | `/api/futures`          | Compare two or three paths as parallel futures                    | Planner      |
| POST   | `/api/roadmap`          | Generate a roadmap or propose a reroute                           | Planner      |
| POST   | `/api/today-plan`       | Turn today's free time into a plan                                | Planner      |
| POST   | `/api/gap`              | Hireability report and four-week sprint                           | Planner      |
| POST   | `/api/proof`            | List repos, audit one, grade a viva answer                        | Verifier     |
| POST   | `/api/identity`         | Resume, LinkedIn copy and pitch                                   | Advocate     |
| POST   | `/api/parent-brief`     | Parent brief in English, Hindi or Telugu                          | Advocate     |
| POST   | `/api/telegram`         | Config, chat linking, test alert, deadline reminder               | Advocate     |
| POST   | `/api/telegram/webhook` | Messages to the Assistant bot, from Telegram only (secret header) | Career Agent |
| POST   | `/api/tts`              | Text-to-speech for one sentence                                   | Advocate     |
| POST   | `/api/interview`        | Mock-interview questions or answer feedback                       | Coach        |
| POST   | `/api/agent`            | Career Agent chat with tools and recent conversation              | Career Agent |
| POST   | `/api/agent/cycle`      | Weekly multi-agent cycle; returns proposals only                  | Career Agent |
