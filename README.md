<p align="center"><img src="public/brand/careeros-mark.svg" alt="CareerOS logo: a path leading to a marigold North Star" width="96" /></p>

# CareerOS — a career GPS for Indian students

**From confusion to clarity, one chapter at a time.**

> _"I don't know what career to choose, what to study, which skills to learn, which projects to
> build, where to find internships or how to get my first job."_

CareerOS answers that student with a **route**, not a chatbot: one living student profile and a
team of AI agents that let them **try careers before choosing**, **compare futures with their
parents**, **follow a roadmap that reroutes itself**, **prove skills with their own code**,
**close the gap to a real job**, **present themselves honestly** and **practise the interview**,
while the student approves every decision.

Built for **PromptWars × InTheLoop** with **Google Gemini**, **Google Antigravity**, **Google Cloud
Run** and **Firebase**.

- **Live app (Cloud Run):** https://careeros.cloud.run/
- **Mirror (Vercel):** https://careeros-merit.vercel.app
- **Demo students:** _Priya_ (just finished Class 10, Hyderabad, Telugu-speaking family) and
  _Arjun_ (3rd-year B.Tech CSE, Tier-3 college), one click from the landing page or the top bar.
- **No login needed.** Everything works in the browser; Google sign-in is optional.

| Career Test Drive (Priya, Class 10)                   | Agent HQ (Arjun, B.Tech)                     |
| ----------------------------------------------------- | -------------------------------------------- |
| ![Career Test Drive](docs/screenshots/test-drive.png) | ![Agent HQ](docs/screenshots/agent.png)      |
| **Career GPS Roadmap with reroute**                   | **Proof of Work skill graph**                |
| ![Roadmap](docs/screenshots/roadmap.png)              | ![Proof of Work](docs/screenshots/proof.png) |

Shareable demo links: append `?demo=priya` or `?demo=arjun` to any page, e.g. `/base-camp?demo=arjun`.

---

## For judges: a 3-minute tour

1. **Open `/base-camp?demo=arjun`.** Base Camp shows Arjun's journey progress, his next chapter
   and milestone, applications due soon and his last mock-interview score. Pick **1 hr** and press
   **Plan my 1 hr**: the Planner turns the time he has into 1–4 concrete tasks, each linked to the
   chapter where it is done.
2. **Press _Ask CareerOS_** (bottom right, on any workspace page) and ask _"What should I focus on
   this week?"_. The same tool-using Career Agent as Agent HQ answers from his real profile.
3. **Open `/interview`** and start a mock interview for _SDE Intern_: five questions pitched at his
   level, each answer scored out of 10 with strengths, improvements and a model answer.
4. **Open `/resume`** and draft his resume and LinkedIn copy. Skills marked _verified_ come only
   from Proof of Work, never from the model.
5. **Open `/agent`**: run the weekly agent cycle, approve or reject proposals, and press **Track application**
   on a match to add it to the Application Tracker.
6. **Switch to Priya** (top bar) and open `/onboard` → **Start fresh**. Onboarding is four short
   steps with pick-lists (state, stage, board/stream/degree, branch, year, goals). Or open _Have a
   resume?_ and paste one to pre-fill every step.

## The problem

Career guidance in India is scattered across coaching centres, relatives, YouTube, job portals and
scholarship sites. A Class 10 student picks a stream (MPC / BiPC / CEC…) with little more than
marks and family pressure. A college student collects "skills" on a resume that recruiters no
longer trust. Existing tools are quizzes, job boards or generic chatbots; none of them **follow the
student over time**, involve the **parents who actually decide**, or **verify** what the student can do.

## What makes CareerOS different

The app is told as **nine chapters of one story**, each answering one question the student has.
**Base Camp** is home, and **Ask CareerOS** is one click away on every workspace page.

| Chapter / feature                  | What it does                                                                                                                                                                                                                                                                                                                                                 | Why it matters                                                                               |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------- |
| **Guided onboarding**              | Four short steps (about you, where you are, what you enjoy, your goal) with pick-lists instead of typing: state and city, stage cards, then only the board, stream, degree, branch and year that fit. Optional **resume import** (PDF or text) pre-fills every step.                                                                                         | Two minutes, no blank forms. Works for a Class 10 student and a final-year engineer alike.   |
| **Career Test Drive**              | A 3-round AI roleplay of a real Indian job (ER night shift, product crisis, audit…). The Explorer agent scores _how_ the student thinks: curiosity, reasoning, empathy, composure and creativity.                                                                                                                                                            | Aptitude by **doing**, not self-reported quizzes. It works for a 15-year-old with no resume. |
| **Parallel Futures + Parent Mode** | 2–3 paths compared side by side from today to age 26: exams, ₹ cost, years to first salary, risk, "a day at 25", plus a merge plan of skills useful in every path. Then a **parent brief in English, Hindi or Telugu**, with read-aloud and print, that answers the family's stated worry first.                                                             | In India, parents decide. We bring them into the decision.                                   |
| **Career GPS Roadmap**             | Dated milestones for the chosen path. Overdue milestones are flagged and the Planner proposes a **reroute** (before/after diff) that the student approves or rejects.                                                                                                                                                                                        | Plans fail. Ours recover instead of guilt-tripping.                                          |
| **Proof of Work**                  | Reads the student's real public GitHub repo, audits it, then runs a **3-question voice viva on their own code**. Skills become **Verified** only if they pass. Snippets are cross-checked against the source so the AI can't quote code that isn't there.                                                                                                    | Self-reported skills and AI-generated portfolios are worthless. Verified skills aren't.      |
| **Dream Job Gap Compiler**         | Paste any job description and get a Hireability score, matched and missing skills (verified skills weighted fully), a **4-week sprint**, truthful resume bullets and a portfolio project. One click pushes the sprint into the roadmap.                                                                                                                      | Turns "I want that internship" into this week's tasks.                                       |
| **Resume Studio**                  | A print-ready resume, LinkedIn headline and About section, and a 30-second pitch for a target role. The model writes the prose; verified skills and education always come from the student's records.                                                                                                                                                        | Honest self-presentation, built from proven work rather than invented claims.                |
| **Interview Coach**                | A five-question mock interview (technical, behavioural with STAR, situational) pitched at the student's real level. Each answer gets a score out of 10, what was good, what to change and a model answer. Past sessions are kept.                                                                                                                            | Practice with feedback that is specific and kind, before the real thing.                     |
| **Agent HQ + Application Tracker** | A weekly cycle: Planner (reroute) → Scout (explainable opportunity matching plus optional live Google Search) → Planner (weekly plan) → Advocate (Telegram digest). Every consequential action is a **proposal awaiting approval**. Matches can be **tracked** through saved → applied → interview → offer, with deadline countdowns and Telegram reminders. | Proactive, connected, and the student stays in control.                                      |
| **Base Camp**                      | Home dashboard: journey progress, next chapter and milestone, deadlines in the next two weeks, latest interview score, approvals waiting, verified skills. **Plan my day** turns 15 min – 2 hr into a short plan; the server trims it so it never exceeds the time chosen.                                                                                   | Answers "what do I do today?" in one screen.                                                 |
| **Ask CareerOS**                   | A floating button on every workspace page that opens the tool-using Career Agent chat. The conversation carries across pages. Hidden on the landing page, public portfolios and onboarding.                                                                                                                                                                  | Help exactly where the student is stuck.                                                     |
| **Account + public portfolio**     | Optional Google sign-in syncs the journey across devices (the student chooses whether to restore or keep), and a one-click **public portfolio** link shows verified skills and projects to recruiters.                                                                                                                                                       | Local-first by default; cloud only when the student wants it.                                |

## Coverage of the 8 problem-statement blocks

| PS block                    | Where it lives in CareerOS                                                                                                                                                                               |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1. Discover your career     | Guided onboarding, resume import, Career Test Drive, interest-based role recommender, Parallel Futures                                                                                                   |
| 2. Build your roadmap       | Parallel Futures timelines, Career GPS Roadmap (generate + reroute), alternative paths and merge plan, Base Camp's next milestone                                                                        |
| 3. Learn & upskill          | Skill graph, gap analysis, 4-week sprint, weekly plan tasks, **Plan my day**                                                                                                                             |
| 4. Build & showcase         | Portfolio project per target role, GitHub audit with improvement suggestions, public portfolio page                                                                                                      |
| 5. Discover opportunities   | Scout's explainable matcher over a curated catalog (hackathons, scholarships, internships, fellowships) + live Google Search grounding, Google Calendar and `.ics` reminders, Application Tracker        |
| 6. Professional identity    | Verified skills, Resume Studio (resume, LinkedIn headline and About, elevator pitch), public portfolio, parent brief                                                                                     |
| 7. Internships & jobs       | Hireability score per real job description, sprint to close the gap, Interview Coach, Application Tracker pipeline with Telegram deadline reminders                                                      |
| 8. Personal AI career agent | Multi-agent weekly cycle, human-in-the-loop approvals, Telegram notifications, tool-using chat available on every page as **Ask CareerOS**, Base Camp daily planning, activity feed across every chapter |

## Architecture

```mermaid
flowchart LR
  subgraph Browser["Browser (no login required)"]
    UI["Next.js App Router UI<br/>Base Camp + 9 story chapters<br/>Ask CareerOS on every page"]
    Store[("Student profile<br/>localStorage, zod-validated")]
    UI <--> Store
  end

  subgraph Server["Cloud Run · Next.js route handlers"]
    API["withApi: rate limit · size cap ·<br/>zod validation · safe errors"]
    TD["/api/test-drive<br/>Explorer"]
    FU["/api/futures · /api/parent-brief<br/>Planner · Advocate"]
    PR["/api/proof<br/>Verifier"]
    GP["/api/gap · /api/roadmap · /api/today-plan<br/>Planner"]
    ID["/api/identity · /api/interview<br/>Advocate · Coach"]
    RI["/api/resume-import<br/>reads a resume into onboarding"]
    CY["/api/agent/cycle<br/>Planner → Scout → Planner → Advocate"]
    CH["/api/agent<br/>function-calling chat"]
    KB[("Curated Indian<br/>knowledge base (RAG)")]
    GM["Gemini client<br/>structured output · file input ·<br/>model fallback · circuit breaker"]
  end

  UI -- "compact profile brief" --> API
  API --> TD & FU & PR & GP & ID & RI & CY & CH
  FU & CY & CH --> KB
  TD & FU & PR & GP & ID & RI & CY & CH --> GM
  GM --> Gemini["Google Gemini API<br/>+ Google Search grounding"]
  PR --> GitHub["GitHub REST API"]
  CY --> Telegram["Telegram Bot API"]
  UI -. "optional sign-in, sync,<br/>public portfolio" .-> Firebase["Firebase Auth<br/>+ Cloud Firestore"]
```

### How the AI is used

- **Structured output everywhere.** Every generation uses a JSON schema derived from a zod schema
  and is validated again on the server, with one corrective retry. The UI never parses free text.
- **The model writes; our code decides.** AI output is post-processed with deterministic rules:
  verified skills and education in Resume Studio come from the student's records, resume-import
  answers are snapped to the form's own option lists, today's plan is trimmed to the time chosen
  and may only link to real chapters.
- **Grounding over guessing (light RAG).** Futures, roadmap and chat prompts include relevant
  entries from a curated knowledge base of Indian streams, exams, careers and opportunities.
  Opportunity links and deadlines come **only** from the catalog or Google Search grounding
  metadata, never from model text.
- **Multimodal input.** An uploaded resume PDF is sent to Gemini as an inline file part next to
  the prompt, read once, and never stored.
- **Agentic and multi-agent.** Specialist agents (Explorer, Planner, Scout, Verifier, Advocate)
  coordinated by an Orchestrator, plus an interview Coach. The chat agent uses **Gemini function
  calling** with typed, zod-validated tools (`searchKnowledge`, `searchOpportunities`, `updateMilestone`,
  `proposeApproval`…).
- **Human in the loop.** Agents create `PendingApproval`s. Payloads are re-validated when the
  student approves, so a malformed proposal can never corrupt their plan.
- **Explainable recommendations.** The Scout's matcher is deterministic: stage eligibility,
  interest overlap, **verified vs self-reported** skills and deadline urgency, each with a
  human-readable reason.
- **Voice and multilingual.** Speech input (en-IN / hi-IN / te-IN) for Test Drive answers, viva
  answers, interview answers and chat. Read-aloud uses an installed browser voice when one exists;
  otherwise (typical for Telugu and Hindi on desktop) it streams **Gemini text-to-speech**
  sentence by sentence, prefetching the next chunk while the current one plays.

## Quality, security and accessibility

**Code quality**

- TypeScript strict, zod as the single source of truth for every API body, AI output and stored
  record.
- Each feature follows the same shape: `schemas.ts` (zod) → `prompts.ts` (pure) → `service.ts`
  (server-only) → a thin `app/api/*/route.ts`, with a `use…` hook and small components on the client.
- ESLint enforces maintainability limits **as errors** in `app/`, `components/` and `lib/`:
  cyclomatic complexity ≤ 10, nesting depth ≤ 3, ≤ 4 parameters, functions ≤ 80 lines, files ≤ 250
  lines and no nested ternaries. `npm run lint` fails on any warning, and Prettier keeps formatting
  consistent.

**Security**

- The Gemini, GitHub and Telegram secrets live only in server env vars (Secret Manager in
  production). They are never sent to the client, and they are redacted from logs (`lib/log.ts`).
- Every API route goes through `withApi` (`lib/api.ts`): per-IP rate limiting, a body cap (256 KB
  by default, 3 MB for resume import; header and actual size), safe JSON parsing, zod validation
  with bounded strings and arrays, and generic error responses. Stack traces and internal messages
  never leak; only explicit `UserFacingError`s are shown.
- **Prompt-injection hygiene:** all user-supplied text (answers, job descriptions, resumes,
  repository code) is wrapped in `<<<label>>>` data blocks, and every system instruction tells the
  model to treat them as untrusted data.
- **Resume import** accepts only real PDFs (checked by file signature) up to 2 MB or plain text.
  Phone numbers and emails are not part of the extraction schema, so they can never be copied.
- Outbound calls are allow-listed (`api.github.com`, `api.telegram.org`, Firebase endpoints in the
  CSP) and use strict username, repo and chat-id validation, timeouts and byte caps. Rendered links
  must pass `isSafeHttpsUrl` (https only, no credentials, no private hosts).
- Security headers on every route: CSP, `X-Frame-Options: DENY`, `nosniff`, a strict referrer
  policy, a Permissions-Policy that allows the microphone on our own origin only, and no
  `X-Powered-By`.
- **Local-first data.** Without sign-in the profile never leaves the browser. With sign-in,
  [`firestore.rules`](firestore.rules) deny everything by default: a saved journey is readable and
  writable only by its owner, and a public portfolio is readable by anyone but writable only by its
  owner, with an allow-listed field set and size limits.
- `npm audit` reports 0 vulnerabilities.

**Efficiency and reliability**

- A Gemini **model fallback chain** with a shared **circuit breaker** (`ModelHealth`). An
  overloaded model (429/503) or a missing one (404) is skipped for 60 s across requests, and
  failover is immediate while other models remain. Search grounding has its own breaker because
  it has its own quota.
- 30 s per-call timeouts. Low "thinking" for the multi-step tool loop. Chat context is
  pre-fetched so most answers take a single model call.
- The client sends a **compact profile brief**, not the whole profile. In-flight guards stop
  duplicate submits, and requests abort on unmount.
- The Firebase SDK is loaded lazily, only for students who sign in, so it costs nothing for
  everyone else. Base Camp's summary is computed locally from the profile with no network call.

**Accessibility (WCAG 2.1 AA)**

- Skip link, landmarks, one `h1` per page, and labelled inputs and pick-lists throughout. Icon-only
  buttons have `aria-label`s.
- `aria-live` regions for AI results, onboarding step changes, the agent feed and the chat log.
  `role="alert"` for errors, and an error summary before a blocked onboarding step.
- Full keyboard support with native buttons and links, `aria-pressed` toggles, `aria-current` on
  the route and step progress, and visible focus rings. The Ask CareerOS panel moves focus into the
  chat when it opens and back to its button on Escape.
- Colour tokens are chosen for ≥ 4.5:1 text contrast. `prefers-reduced-motion` is respected,
  `<html lang>` follows the student's language, and print styles are provided for the parent brief
  and the resume.

## Testing

```bash
npm test          # Vitest: 431 tests across 64 files
npm run check     # lint + typecheck + tests + production build
```

Coverage includes:

- request validation for every route
- the rate limiter, the API wrapper and error mapping
- the AI fallback chain and circuit breaker
- every prompt builder, including injection-delimiter neutralisation
- AI services with Gemini mocked, and GitHub file selection and snippet grounding
- the deterministic post-processing of AI output: resume-import mapping, plan budget trimming,
  records-over-model rules in Resume Studio
- skill merging, roadmap maths, reroute and approval resolution
- the opportunity matcher, the application pipeline and deadlines, the full agent cycle, Telegram
  flows and the knowledge-catalog integrity
- onboarding steps, stage pick-lists and branch composition, Base Camp's summary
- Firebase config, portfolio mapping and the account panel, with Firebase mocked
- store persistence and corruption recovery
- component tests for key interactive UI (onboarding, resume import, Base Camp, Ask CareerOS,
  interview, resume, tracker, approvals and more)

CI (`.github/workflows/ci.yml`) runs lint, typecheck, tests and build on every push.

## API routes

| Method & route             | Purpose                                                                    |
| -------------------------- | -------------------------------------------------------------------------- |
| `POST /api/test-drive`     | Start, continue or evaluate a Career Test Drive                            |
| `POST /api/futures`        | Compare 2–3 paths as parallel futures (knowledge-grounded)                 |
| `POST /api/parent-brief`   | Parent brief in en / hi / te                                               |
| `POST /api/proof`          | List repos, audit a repo, grade a viva answer                              |
| `POST /api/gap`            | Hireability gap report and 4-week sprint                                   |
| `POST /api/roadmap`        | Generate a roadmap or propose a reroute                                    |
| `POST /api/identity`       | Resume Studio: resume, LinkedIn copy and pitch for a target role           |
| `POST /api/interview`      | Interview Coach: write the question set, or evaluate one answer            |
| `POST /api/resume-import`  | Read a pasted or uploaded (PDF) resume into onboarding answers             |
| `POST /api/today-plan`     | Base Camp: turn the time available today into a short plan                 |
| `POST /api/agent/cycle`    | Run the weekly multi-agent cycle (returns proposals only)                  |
| `POST /api/agent`          | Tool-using chat with the Career Agent (Agent HQ and Ask CareerOS)          |
| `POST /api/telegram`       | Telegram config, link via `/start` code, test alert, deadline reminder     |
| `POST /api/tts`            | Gemini text-to-speech for one sentence chunk (returns `audio/wav`)         |
| `POST /api/ai`             | Minimal Gemini check (JSON or text) behind the same safeguards             |
| `GET /api/firebase-config` | Public Firebase web config from server env, or `enabled: false` when unset |

## Run locally

```bash
npm install
cp .env.example .env.local   # then set GEMINI_API_KEY
npm run dev                  # http://localhost:3000
```

| Variable                                                                             | Required | Notes                                                                                                                                                |
| ------------------------------------------------------------------------------------ | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GEMINI_API_KEY`                                                                     | Yes      | Google AI Studio key                                                                                                                                 |
| `GEMINI_MODELS`                                                                      | No       | Comma-separated fallback chain. Default: `gemini-3.5-flash-lite,gemini-flash-lite-latest,gemini-3.5-flash,gemini-3.8-flash`                          |
| `GEMINI_MODEL`                                                                       | No       | Optional override, tried first                                                                                                                       |
| `GEMINI_TTS_MODELS`                                                                  | No       | Text-to-speech fallback chain. Default: `gemini-3.8-flash-tts,gemini-2.5-flash-preview-tts,gemini-3.1-flash-tts-preview`                             |
| `GITHUB_TOKEN`                                                                       | No       | Raises the GitHub API rate limit for Proof of Work                                                                                                   |
| `TELEGRAM_BOT_TOKEN`, `TELEGRAM_BOT_USERNAME`                                        | No       | Enables Telegram digests and deadline reminders (create a bot with @BotFather)                                                                       |
| `SITE_URL`                                                                           | No       | Public base URL (e.g. your `run.app` URL) so link previews use absolute social-card URLs                                                             |
| `FIREBASE_API_KEY`, `FIREBASE_AUTH_DOMAIN`, `FIREBASE_PROJECT_ID`, `FIREBASE_APP_ID` | No       | Enables optional Google sign-in, cloud sync and public portfolios. Without them the Account page says accounts are off; everything else still works. |

### Optional: Firebase sign-in, sync and portfolios

1. Create a Firebase project and add a **Web app**; copy its config into the four `FIREBASE_*`
   variables. These values are public by design (they identify the project); access is controlled
   by the security rules, not by keeping them secret.
2. **Authentication → Sign-in method:** enable **Google**. Under **Settings → Authorized domains**,
   add every domain the app is served from (e.g. your `run.app` and `vercel.app` domains).
3. **Firestore Database:** create a database, then paste [`firestore.rules`](firestore.rules) into
   **Rules** and publish.

The config is served at runtime by `GET /api/firebase-config`, so the same build works with or
without Firebase.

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
`--set-env-vars TELEGRAM_BOT_USERNAME=your_bot`. For Firebase, add the four `FIREBASE_*` values
with `--set-env-vars`. Grant the Cloud Run service account the _Secret Manager Secret Accessor_
role if prompted.

## Project structure

```
app/                 pages (Base Camp + one per chapter) and API route handlers
components/          UI by feature (onboard, base-camp, ask, test-drive, futures, proof, gap,
                     roadmap, resume, interview, tracker, agent, account, portfolio) + ui/ kit
lib/features/*       per-feature schemas.ts (zod), prompts.ts (pure), service.ts (server-only)
lib/agents/          orchestrator, typed tools, chat context builder
lib/firebase/        lazy Firebase loading, auth, sync and portfolio publishing
lib/gemini.ts        resilient Gemini client (structured output, file input, grounding, function calling)
lib/api.ts           secure route wrapper · lib/rateLimit.ts · lib/log.ts · lib/url.ts
lib/journey.ts       the chapter-by-chapter story model
data/knowledge/      curated Indian streams, exams, careers and opportunities
firestore.rules      Firestore security rules for synced journeys and public portfolios
tests/               Vitest unit and component tests
```

## Scalability and future scope

- Stateless server: Cloud Run scales horizontally, and Firestore already holds synced journeys
  and portfolios. School and counsellor dashboards can build on the same data with
  role-based rules.
- **Cloud Scheduler** can trigger the weekly agent cycle and deadline reminders server-side, for
  truly autonomous digests.
- Live voice conversation for onboarding and the Interview Coach (talk-back mode), and more Indian
  languages.
- Partnerships: verified-skill portfolios as a hiring signal for startups, and school counsellor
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
| Built with        | Google Gemini · Google Antigravity · Google Cloud Run · Firebase      |

**Author:** Sunil Dehru
