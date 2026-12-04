# Security

CareerOS handles students' career plans, so it is built to keep their data theirs and to treat
everything a student or a model sends as untrusted.

## Reporting a problem

Please contact the maintainer privately through the GitHub profile at
https://github.com/sunildehru rather than opening a public issue. Include the route or page,
what you sent and what happened.

## How the app is protected

| Area             | Protection                                                                                                                                                                                                                                                           | Code                                                                 |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| API boundary     | Every POST route runs through `withApi`: per-IP rate limit before the body is read, a body-size cap (256 KB, 3 MB for resume PDFs), JSON and zod validation with bounded strings and arrays, and generic error messages. Internal errors are logged, never returned. | `lib/api.ts`, `lib/rateLimit.ts`                                     |
| Secrets          | Gemini, GitHub and Telegram keys live only in server environment variables (Secret Manager on Cloud Run) and are redacted from logs. The Firebase web config is public by design; access is controlled by the rules below.                                           | `lib/log.ts`, `.env.example`                                         |
| Prompt injection | Student text, job descriptions, resumes and repository code are wrapped as `<<<label>>>` data blocks with injected end markers neutralised, and every system instruction tells the model to treat them as data.                                                      | `lib/ai-helpers.ts`                                                  |
| AI output        | Every model answer is validated against a zod schema; facts, links and verified skills come from our records, never from model text. Consequential agent actions become approvals the student decides.                                                               | `lib/gemini/`, `lib/features/agent/approvals.ts`                     |
| Outbound calls   | Only `api.github.com`, `api.telegram.org`, Google AI and Firebase endpoints, with strict input patterns, timeouts and byte caps. Rendered links must pass `isSafeHttpsUrl`.                                                                                          | `lib/github.ts`, `lib/telegram.ts`, `lib/url.ts`                     |
| Telegram         | Linking returns a chat handle signed with an HMAC of the chat id; the bot only messages chats whose signature checks out.                                                                                                                                            | `lib/telegram.ts`                                                    |
| Telegram webhook | The Assistant bot's webhook refuses calls without Telegram's secret header (compared in constant time), validates the update with zod, answers private chats only, limits AI questions per chat and ignores repeated deliveries.                                     | `app/api/telegram/webhook/route.ts`, `lib/features/assistant/bot.ts` |
| Browser          | Content Security Policy, `X-Frame-Options: DENY`, `nosniff`, a strict referrer policy, a microphone-only Permissions-Policy, no `X-Powered-By`.                                                                                                                      | `next.config.ts`                                                     |
| Stored data      | The profile stays in the browser unless the student signs in. Firestore rules deny by default: a journey is readable and writable only by its owner; a public portfolio is readable by anyone, writable only by its owner, with an allow-listed field set.           | `lib/store.tsx`, `firestore.rules`                                   |
| Dependencies     | `npm audit` reports no known vulnerabilities; CI runs lint, types, tests and a build on every push.                                                                                                                                                                  | `package.json`, `.github/workflows/ci.yml`                           |

## Known limits

Rate limiting is in memory per server instance, and Proof of Work verifies understanding of a
repository's code rather than ownership of the GitHub account. Both are listed in the README's
Limitations section.
