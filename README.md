<p align="center"><img src="public/brand/careeros-mark.svg" alt="CareerOS logo: a path leading to a marigold North Star" width="96" /></p>

# CareerOS — a career GPS for Indian students

**From confusion to clarity, one chapter at a time.**

> _"I don't know what career to choose, what to study, which skills to learn, which projects to
> build, where to find internships or how to get my first job."_

CareerOS answers that student with a **route**, not a chatbot: one living student profile and a
team of AI agents that let them **try careers before choosing**, **compare futures with their
parents**, **follow a roadmap that reroutes itself**, **prove skills with their own code**, and
**close the gap to a real job**, while the student approves every decision.

Built for **PromptWars × InTheLoop** with **Google Gemini**, **Google Antigravity** and **Google Cloud Run**.

- **Live app:** _add your Cloud Run URL here_
- **Demo students:** _Priya_ (just finished Class 10, Hyderabad, Telugu-speaking family) and
  _Arjun_ (3rd-year B.Tech CSE, Tier-3 college), one click from the landing page.

| Career Test Drive (Priya, Class 10)                   | Agent HQ (Arjun, B.Tech)                     |
| ----------------------------------------------------- | -------------------------------------------- |
| ![Career Test Drive](docs/screenshots/test-drive.png) | ![Agent HQ](docs/screenshots/agent.png)      |
| **Career GPS Roadmap with reroute**                   | **Proof of Work skill graph**                |
| ![Roadmap](docs/screenshots/roadmap.png)              | ![Proof of Work](docs/screenshots/proof.png) |

Shareable demo links: append `?demo=priya` or `?demo=arjun` to any page, e.g. `/agent?demo=arjun`.

---

## The problem

Career guidance in India is scattered across coaching centres, relatives, YouTube, job portals and
scholarship sites. A Class 10 student picks a stream (MPC / BiPC / CEC…) with little more than
marks and family pressure. A college student collects "skills" on a resume that recruiters no
longer trust. Existing tools are quizzes, job boards or generic chatbots; none of them **follow the
student over time**, involve the **parents who actually decide**, or **verify** what the student can do.

## What makes CareerOS different

| Signature feature                  | What it does                                                                                                                                                                                                                                                                                     | Why it matters                                                                               |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------- |
| **Career Test Drive**              | A 3-round AI roleplay of a real Indian job (ER night shift, product crisis, audit…). The Explorer agent scores _how_ the student thinks: curiosity, reasoning, empathy, composure and creativity.                                                                                                | Aptitude by **doing**, not self-reported quizzes. It works for a 15-year-old with no resume. |
| **Parallel Futures + Parent Mode** | 2–3 paths compared side by side from today to age 26: exams, ₹ cost, years to first salary, risk, "a day at 25", plus a merge plan of skills useful in every path. Then a **parent brief in English, Hindi or Telugu**, with read-aloud and print, that answers the family's stated worry first. | In India, parents decide. We bring them into the decision.                                   |
| **Career GPS Roadmap**             | Dated milestones for the chosen path. Overdue milestones are flagged and the Planner proposes a **reroute** (before/after diff) that the student approves or rejects.                                                                                                                            | Plans fail. Ours recover instead of guilt-tripping.                                          |
| **Proof of Work**                  | Reads the student's real public GitHub repo, audits it, then runs a **3-question voice viva on their own code**. Skills become **Verified** only if they pass. Snippets are cross-checked against the source so the AI can't quote code that isn't there.                                        | Self-reported skills and AI-generated portfolios are worthless. Verified skills aren't.      |
| **Dream Job Gap Compiler**         | Paste any job description and get a Hireability score, matched and missing skills (verified skills weighted fully), a **4-week sprint**, truthful resume bullets and a portfolio project. One click pushes the sprint into the roadmap.                                                          | Turns "I want that internship" into this week's tasks.                                       |
| **Autonomous agent team**          | A weekly cycle: Planner (reroute) → Scout (explainable opportunity matching plus optional live Google Search) → Planner (weekly plan) → Advocate (Telegram digest). Every consequential action is a **proposal awaiting approval**. Plus a tool-using chat agent.                                | Proactive, connected, and the student stays in control.                                      |

## Coverage of the 8 problem-statement blocks

| PS block                    | Where it lives in CareerOS                                                                                                                                                            |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1. Discover your career     | Onboarding, Career Test Drive, interest-based role recommender, Parallel Futures                                                                                                      |
| 2. Build your roadmap       | Parallel Futures timelines, Career GPS Roadmap (generate + reroute), alternative paths and merge plan                                                                                 |
| 3. Learn & upskill          | Skill graph, gap analysis, 4-week sprint, weekly plan tasks                                                                                                                           |
| 4. Build & showcase         | Portfolio project per target role, GitHub audit with improvement suggestions                                                                                                          |
| 5. Discover opportunities   | Scout's explainable matcher over a curated catalog (hackathons, scholarships, internships, fellowships) + live Google Search grounding, Google Calendar and `.ics` deadline reminders |
| 6. Professional identity    | Verified skills, truthful resume bullets, viva as interview practice, parent brief                                                                                                    |
| 7. Internships & jobs       | Hireability score per real job description, sprint to close the gap, opportunity shortlist with approvals                                                                             |
| 8. Personal AI career agent | Multi-agent weekly cycle, human-in-the-loop approvals, Telegram notifications, tool-using chat, activity feed across every chapter                                                    |

## Architecture

```mermaid
flowchart LR
  subgraph Browser["Browser (no login)"]
    UI["Next.js App Router UI<br/>7 story chapters"]
    Store[("Student profile<br/>localStorage, zod-validated")]
    UI <--> Store
  end

  subgraph Server["Cloud Run · Next.js route handlers"]
    API["withApi: rate limit · size cap ·<br/>zod validation · safe errors"]
    TD["/api/test-drive<br/>Explorer"]
    FU["/api/futures · /api/parent-brief<br/>Planner · Advocate"]
    PR["/api/proof<br/>Verifier"]
    GP["/api/gap · /api/roadmap<br/>Planner"]
    CY["/api/agent/cycle<br/>Planner → Scout → Planner → Advocate"]
    CH["/api/agent<br/>function-calling chat"]
    KB[("Curated Indian<br/>knowledge base (RAG)")]
    GM["Gemini client<br/>structured output · model fallback ·<br/>circuit breaker · timeouts"]
  end

  UI -- "compact profile brief" --> API
  API --> TD & FU & PR & GP & CY & CH
  FU & CY & CH --> KB
  TD & FU & PR & GP & CY & CH --> GM
  GM --> Gemini["Google Gemini API<br/>+ Google Search grounding"]
  PR --> GitHub["GitHub REST API"]
  CY --> Telegram["Telegram Bot API"]
```

### How the AI is used

- **Structured output everywhere.** Every generation uses a JSON schema derived from a zod schema
  and is validated again on the server, with one corrective retry. The UI never parses free text.
- **Grounding over guessing (light RAG).** Futures, roadmap and chat prompts include relevant
  entries from a curated knowledge base of Indian streams, exams, careers and opportunities.
  Opportunity links and deadlines come **only** from the catalog or Google Search grounding
  metadata, never from model text.
- **Agentic and multi-agent.** Specialist agents (Explorer, Planner, Scout, Verifier, Advocate)
  coordinated by an Orchestrator. The chat agent uses **Gemini function calling** with typed,
  zod-validated tools (`searchKnowledge`, `searchOpportunities`, `updateMilestone`,
  `proposeApproval`…).
- **Human in the loop.** Agents create `PendingApproval`s. Payloads are re-validated when the
  student approves, so a malformed proposal can never corrupt their plan.
- **Explainable recommendations.** The Scout's matcher is deterministic: stage eligibility,
  interest overlap, **verified vs self-reported** skills and deadline urgency, each with a
  human-readable reason.
- **Voice and multilingual.** Speech input (en-IN / hi-IN / te-IN) for Test Drive answers, viva
  answers and chat. Read-aloud uses an installed browser voice when one exists; otherwise (typical
  for Telugu and Hindi on desktop) it streams **Gemini text-to-speech** sentence by sentence,
  prefetching the next chunk while the current one plays.

## Quality, security and accessibility

**Security**

- The Gemini, GitHub and Telegram secrets live only in server env vars (Secret Manager in
  production). They are never sent to the client, and they are redacted from logs (`lib/log.ts`).
- Every API route goes through `withApi` (`lib/api.ts`): per-IP rate limiting, a 256 KB body cap
  (header and actual size), safe JSON parsing, zod validation with bounded strings and arrays,
  and generic error responses. Stack traces and internal messages never leak; only explicit
  `UserFacingError`s are shown.
- **Prompt-injection hygiene:** all user-supplied text (answers, job descriptions, repository
  code) is wrapped in `<<<label>>>` data blocks, and every system instruction tells the model to
  treat them as untrusted data.
- Outbound calls are allow-listed (`api.github.com`, `api.telegram.org`) and use strict
  username, repo and chat-id validation, timeouts and byte caps. Rendered links must pass
  `isSafeHttpsUrl` (https only, no credentials, no private hosts).
- Security headers on every route: CSP, `X-Frame-Options: DENY`, `nosniff`, a strict referrer
  policy, a Permissions-Policy that allows the microphone on our own origin only, and no
  `X-Powered-By`.
- No accounts and no database. The profile stays in the student's browser.

**Efficiency and reliability**

- A Gemini **model fallback chain** with a shared **circuit breaker** (`ModelHealth`). An
  overloaded model (429/503) or a missing one (404) is skipped for 60 s across requests, and
  failover is immediate while other models remain. Search grounding has its own breaker because
  it has its own quota.
- 30 s per-call timeouts. Low "thinking" for the multi-step tool loop. Chat context is
  pre-fetched so most answers take a single model call.
- The client sends a **compact profile brief**, not the whole profile. In-flight guards stop
  duplicate submits, and requests abort on unmount.

**Accessibility (WCAG 2.1 AA)**

- Skip link, landmarks, one `h1` per page, and labelled inputs throughout. Icon-only buttons have
  `aria-label`s.
- `aria-live` regions for AI results, the agent feed and the chat log. `role="alert"` for errors,
  and `aria-busy` while loading.
- Full keyboard support with native buttons and links, `aria-pressed` toggles and visible focus rings.
- Colour tokens are chosen for ≥ 4.5:1 text contrast. `prefers-reduced-motion` is respected,
  `<html lang>` follows the student's language, and print styles are provided for the parent brief.

## Testing

```bash
npm test          # Vitest: 273 tests across 37 files
npm run check     # lint + typecheck + tests + production build
```

Coverage includes:

- request validation for every route
- the rate limiter, the API wrapper and error mapping
- the AI fallback chain and circuit breaker
- every prompt builder, including injection-delimiter neutralisation
- AI services with Gemini mocked, and GitHub file selection and snippet grounding
- skill merging, roadmap maths, reroute and approval resolution
- the opportunity matcher, the full agent cycle, Telegram flows and the knowledge-catalog integrity
- store persistence and corruption recovery
- component tests for key interactive UI

CI (`.github/workflows/ci.yml`) runs lint, typecheck, tests and build on every push.

## API routes

| Method & route           | Purpose                                                            |
| ------------------------ | ------------------------------------------------------------------ |
| `POST /api/test-drive`   | Start, continue or evaluate a Career Test Drive                    |
| `POST /api/futures`      | Compare 2–3 paths as parallel futures (knowledge-grounded)         |
| `POST /api/parent-brief` | Parent brief in en / hi / te                                       |
| `POST /api/proof`        | List repos, audit a repo, grade a viva answer                      |
| `POST /api/gap`          | Hireability gap report and 4-week sprint                           |
| `POST /api/roadmap`      | Generate a roadmap or propose a reroute                            |
| `POST /api/agent/cycle`  | Run the weekly multi-agent cycle (returns proposals only)          |
| `POST /api/agent`        | Tool-using chat with the Career Agent                              |
| `POST /api/telegram`     | Telegram config, link via `/start` code, test alert                |
| `POST /api/tts`          | Gemini text-to-speech for one sentence chunk (returns `audio/wav`) |

## Run locally

```bash
npm install
cp .env.example .env.local   # then set GEMINI_API_KEY
npm run dev                  # http://localhost:3000
```

| Variable                                      | Required | Notes                                                                                                                       |
| --------------------------------------------- | -------- | --------------------------------------------------------------------------------------------------------------------------- |
| `GEMINI_API_KEY`                              | Yes      | Google AI Studio key                                                                                                        |
| `GEMINI_MODELS`                               | No       | Comma-separated fallback chain. Default: `gemini-3.5-flash-lite,gemini-flash-lite-latest,gemini-3.5-flash,gemini-3.8-flash` |
| `GEMINI_MODEL`                                | No       | Optional override, tried first                                                                                              |
| `GEMINI_TTS_MODELS`                           | No       | Text-to-speech fallback chain. Default: `gemini-3.8-flash-tts,gemini-2.5-flash-preview-tts,gemini-3.1-flash-tts-preview`    |
| `GITHUB_TOKEN`                                | No       | Raises the GitHub API rate limit for Proof of Work                                                                          |
| `TELEGRAM_BOT_TOKEN`, `TELEGRAM_BOT_USERNAME` | No       | Enables Telegram digests (create a bot with @BotFather)                                                                     |
| `SITE_URL`                                    | No       | Public base URL (e.g. your `run.app` URL) so link previews use absolute social-card URLs                                    |

## Deploy to Google Cloud Run

```bash
gcloud services enable run.googleapis.com cloudbuild.googleapis.com secretmanager.googleapis.com
printf "%s" "YOUR_GEMINI_API_KEY" | gcloud secrets create gemini-api-key --data-file=-

gcloud run deploy careeros \
  --source . \
  --region asia-south1 \
  --allow-unauthenticated \
  --set-secrets GEMINI_API_KEY=gemini-api-key:latest
```

To add Telegram, create `telegram-bot-token` the same way. Then add
`--set-secrets TELEGRAM_BOT_TOKEN=telegram-bot-token:latest` and
`--set-env-vars TELEGRAM_BOT_USERNAME=your_bot`. Grant the Cloud Run service account the
_Secret Manager Secret Accessor_ role if prompted.

## Project structure

```
app/                 pages (one per chapter) and API route handlers
components/          UI by feature (test-drive, futures, proof, gap, roadmap, agent) + ui/ kit
lib/features/*       per-feature schemas.ts (zod), prompts.ts (pure), service.ts (server-only)
lib/agents/          orchestrator, typed tools, chat context builder
lib/gemini.ts        resilient Gemini client (structured output, grounding, function calling)
lib/api.ts           secure route wrapper · lib/rateLimit.ts · lib/log.ts · lib/url.ts
lib/journey.ts       the chapter-by-chapter story model
data/knowledge/      curated Indian streams, exams, careers and opportunities
tests/               Vitest unit and component tests
```

## Scalability and future scope

- Stateless server: Cloud Run scales horizontally. Moving the profile to **Firestore** with
  Google sign-in enables cross-device sync and schools or counsellor dashboards.
- **Cloud Scheduler** can trigger the weekly agent cycle server-side, for truly autonomous
  digests.
- Live voice conversation for onboarding (talk-back mode), and more Indian languages.
- Partnerships: verified-skill profiles as a hiring signal for startups, and school counsellor
  cohorts.

## Submission

|                   |                                                                       |
| ----------------- | --------------------------------------------------------------------- |
| Event             | **PromptWars × InTheLoop** (in association with Hack2skill)           |
| Problem statement | **AI-Powered Career OS** — from career confusion to career clarity    |
| Venue             | Seminar Hall, ACE Engineering College, Hyderabad                      |
| Event day         | Friday, 4 December 2026                                               |
| Submission        | Hack2skill — public GitHub repo, live Cloud Run app and LinkedIn post |
| Category          | Solo entry                                                            |
| Built with        | Google Gemini · Google Antigravity · Google Cloud Run                 |

**Author:** Sunil Dehru
