<p align="center"><img src="public/brand/careeros-mark.svg" alt="CareerOS logo: a path leading to a marigold North Star" width="96" /></p>

<h1 align="center">CareerOS</h1>

<p align="center"><strong>A career GPS for Indian students: from confusion to clarity, one chapter at a time.</strong></p>

<p align="center">Try careers before choosing them · Prove skills with real code · Let AI agents plan the week, while you make every decision</p>

<p align="center">
  <a href="https://github.com/sunildehru/CareerOS-Merit/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/sunildehru/CareerOS-Merit/actions/workflows/ci.yml/badge.svg" /></a>
  <a href="https://github.com/sunildehru/CareerOS-Merit/actions/workflows/e2e.yml"><img alt="Browser tests" src="https://github.com/sunildehru/CareerOS-Merit/actions/workflows/e2e.yml/badge.svg" /></a>
  <img alt="Tests: 543 unit and component, 34 browser" src="https://img.shields.io/badge/tests-543%20%2B%2034%20browser-2f6f5e" />
  <img alt="Coverage of lib: 91%" src="https://img.shields.io/badge/coverage%20(lib)-91%25-2f6f5e" />
  <img alt="Accessibility: WCAG 2.1 AA checked with axe" src="https://img.shields.io/badge/a11y-WCAG%202.1%20AA%20(axe)-2f6f5e" />
  <img alt="npm audit: 0 vulnerabilities" src="https://img.shields.io/badge/npm%20audit-0%20vulnerabilities-2f6f5e" />
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-2f6f5e" /></a>
</p>

<p align="center">
  <a href="https://careeros-merit-314990470691.asia-southeast1.run.app/"><strong>Live app</strong></a> ·
  <a href="https://careeros-merit.vercel.app">Mirror</a> ·
  <a href="https://careeros-merit-314990470691.asia-southeast1.run.app/base-camp?demo=arjun">60-second demo</a> ·
  <a href="docs/PROBLEM-STATEMENT.md">Problem statement map</a> ·
  <a href="docs/ARCHITECTURE.md">Architecture</a> ·
  <a href="docs/api/README.md">API</a> ·
  <a href="docs/testing/README.md">Testing</a>
</p>

> _"I don't know what career to choose, what to study, which skills to learn, which projects to
> build, where to find internships or how to get my first job."_

CareerOS answers that student with a **route**, not a chatbot: one living student profile and a
team of AI agents that let them **try careers before choosing**, **compare futures with their
parents**, **follow a roadmap that reroutes itself**, **prove skills with their own code**,
**close the gap to a real job**, **present themselves honestly** and **practise the interview**,
while the student approves every decision.

Built for **PromptWars × InTheLoop** (AI-Powered Career OS) with **Google Gemini**, **Google
Antigravity**, **Google Cloud Run** and **Firebase**.

| In one line   |                                                                                                  |
| ------------- | ------------------------------------------------------------------------------------------------ |
| **For**       | Indian students from Class 10 to their first job, and the parents who help them decide           |
| **Covers**    | All eight areas of the problem statement, each mapped to live pages, API routes and tests        |
| **AI**        | Gemini with structured output, function calling, Google Search grounding, PDF input and speech   |
| **Principle** | The model writes, our code decides: scores, matches, dates and verified skills are deterministic |
| **Trust**     | No login, local-first data, every agent action waits for the student's approval                  |

- **Live app (Cloud Run):** https://careeros-merit-314990470691.asia-southeast1.run.app/
- **Mirror (Vercel):** https://careeros-merit.vercel.app
- **Demo students:** _Priya_ (just finished Class 10, Hyderabad, Telugu-speaking family) and
  _Arjun_ (3rd-year B.Tech CSE, Tier-3 college), one click from the landing page or the top bar.
  Opening a demo never overwrites your own profile.
- **No login needed.** Everything works in the browser; Google sign-in is optional.
- **Start here (60 seconds):** open [Base Camp as Arjun](https://careeros-merit-314990470691.asia-southeast1.run.app/base-camp?demo=arjun), press
  **Plan my 1 hr**, then **Ask CareerOS** at the bottom right. All eight problem-statement areas,
  quoted from the brief with live links, routes and tests:
  [docs/PROBLEM-STATEMENT.md](docs/PROBLEM-STATEMENT.md).

![Base Camp: next step, plan my day, career readiness and the eight Career OS areas](docs/screenshots/base-camp.png)

| Career Test Drive (Priya, Class 10)                   | Agent HQ (Arjun, B.Tech)                     |
| ----------------------------------------------------- | -------------------------------------------- |
| ![Career Test Drive](docs/screenshots/test-drive.png) | ![Agent HQ](docs/screenshots/agent.png)      |
| **Career GPS Roadmap with reroute**                   | **Proof of Work skill graph**                |
| ![Roadmap](docs/screenshots/roadmap.png)              | ![Proof of Work](docs/screenshots/proof.png) |

Shareable demo links: append `?demo=priya` or `?demo=arjun` to any page, e.g. `/base-camp?demo=arjun`.

---

## For judges: a 3-minute tour

1. **Open `/base-camp?demo=arjun`.** A banner marks Arjun as a sample student. Base Camp shows his
   journey, next chapter and milestone, deadlines, a **career-readiness score** broken into six
   weighted parts, and the **eight Career OS areas** from the problem statement, each linked to the
   screens that cover it. Pick **1 hr** and press **Plan my 1 hr**: the Planner turns the time he
   has into 1–4 tasks, each linked to the chapter where it is done.
2. **Press _Ask CareerOS_** (bottom right on any workspace page) and tap _"I don't know what career
   to choose. Guide me step by step."_ The tool-using Career Agent walks him through the whole route
   from his real profile.
3. **Open `/roadmap`**: the dated route, plus **courses and certifications** picked for his stage
   and skill gaps (NPTEL, freeCodeCamp, AWS, LeetCode…), each with the reason it was chosen.
4. **Open `/agent`**: run the weekly agent cycle, approve or reject proposals, and press **Track
   application** on a hackathon, competition, open-source programme or event.
5. **Open `/interview`** for a five-question mock interview, and `/resume` for his resume and
   LinkedIn copy. Skills marked _verified_ come only from Proof of Work, never from the model.
6. **Press _Start my own_** in the banner. Onboarding opens as a focused four-step flow that starts
   blank. On step 3, try the **1-minute interest quiz**; on step 1, _Have a resume?_ pre-fills
   every step. Press **Back to my profile** in a later demo and the student's own answers return.

## Evaluation scorecard

One rule runs through the code: **the model writes, our code decides.** Scores, matches,
dates, eligibility, verified skills and plan budgets come from deterministic, tested functions;
Gemini writes the words around them and its output is validated before anything uses it.

| Criterion                       | What is implemented                                                                                                                                                                                                                                                                                                                                                                          | Where                                                                                                                   |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| **Code quality**                | TypeScript strict; zod for every request, AI answer and stored record; one shape per feature (schemas → prompts → service → thin route → hook → components); ESLint size and complexity limits as errors with zero warnings allowed; agents defined once                                                                                                                                     | `eslint.config.mjs`, `lib/features/*`, `lib/agents/team.ts`, [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md)             |
| **Security**                    | `withApi` on every POST route (rate limit, body cap, validation, safe errors); prompt-injection fencing; CSP and security headers; signed Telegram chat handles; outbound allow-list and `isSafeHttpsUrl`; owner-only Firestore rules; 0 npm audit findings                                                                                                                                  | `lib/api.ts`, `lib/ai-helpers.ts`, `next.config.ts`, `lib/telegram.ts`, `firestore.rules`, [`SECURITY.md`](SECURITY.md) |
| **Efficiency**                  | Model fallback chain with a shared circuit breaker; 30 s timeouts; compact profile briefs; pre-fetched chat context; parallel agent-cycle steps; one reused Gemini client; Firebase loaded only on sign-in; deterministic scoring with no model call                                                                                                                                         | `lib/ai-helpers.ts`, `lib/gemini/`, `lib/agents/context.ts`, `lib/features/agent/cycle.ts`                              |
| **Testing**                     | 543 Vitest tests in 81 files (unit, route-handler, contract, component, axe-core and colour-contrast) plus 34 Playwright browser tests with axe on desktop and a phone; Gemini, GitHub, Telegram and Firebase mocked; CI fails if `lib/` coverage drops below 90% (currently about 91%)                                                                                                      | `tests/`, `vitest.config.mts`, `.github/workflows/ci.yml`                                                               |
| **Accessibility**               | WCAG 2.1 AA target, checked with axe in jsdom and in a real browser on desktop and a phone, colour contrast included (not an independent audit): skip link, landmarks, one `h1` and ordered headings, labelled controls, focus moved to each new step, live regions, labelled progress bars, reduced motion, three languages with voice input and read-aloud; axe-core on every chapter page | `tests/e2e/accessibility.spec.ts`, `tests/a11y.test.tsx`, `tests/contrast.test.ts`                                      |
| **Problem statement alignment** | All eight areas covered, point by point below; every chapter names its area; the "ultimate challenge" (a lost Class 10 student) is the landing story, a demo persona and a one-tap question                                                                                                                                                                                                  | `lib/career-areas.ts`, `lib/journey.ts`, [table below](#problem-statement-point-by-point)                               |

**Code quality, measured** (run `npm run check` to reproduce):

| Measure                                     | Value                                                                                                               |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Source files / lines (app, components, lib) | 297 files, about 18,700 lines, 62 lines per file on average                                                         |
| Largest source file                         | 236 lines (`lib/demo.ts`, demo data); every file is under the 250-line limit                                        |
| ESLint limits, enforced as errors           | complexity 10, nesting depth 3, 4 parameters, 80 lines per function, 250 per file; zero warnings allowed            |
| TypeScript                                  | `strict`, plus `noUnusedLocals`, `noUnusedParameters`, `noImplicitOverride`, `noFallthroughCasesInSwitch`           |
| Escape hatches                              | 0 `any`, 0 `@ts-ignore`, 0 `eslint-disable` in app code                                                             |
| Formatting                                  | Prettier, checked in CI; `.editorconfig` for editors                                                                |
| Tests                                       | 543 Vitest tests in 81 files and 34 Playwright browser tests; `lib/` coverage about 91% (CI gate 90%, branches 80%) |
| Dependencies                                | `npm audit`: 0 vulnerabilities                                                                                      |

## Requirements traceability

Each requirement, the code that meets it, and the tests that prove it (all in `tests/`).

| Requirement                                  | Implementation                                                        | Tests                                                                                                                                             |
| -------------------------------------------- | --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Interest and aptitude assessment             | `lib/features/interest-quiz.ts`, `lib/features/test-drive/`           | `interestQuiz.test.tsx` ("ranks the most-ticked types first"), `testDrive.test.ts`, `testDriveRoute.test.ts`                                      |
| Explainable career recommendations           | `lib/features/test-drive/roles.ts` (`recommendRoles`)                 | `testDrive.test.ts` ("ranks software engineer first for coding, computers and maths"), `learning.test.ts`                                         |
| Parallel futures and the parent brief        | `lib/features/futures/`, `lib/features/parents/`                      | `futures.test.ts` ("grounds the prompt in the knowledge base"), `parents.test.ts`                                                                 |
| Dated roadmap that reroutes with approval    | `lib/features/roadmap/`, `lib/features/agent/approvals.ts`            | `roadmapService.test.ts`, `milestones.test.ts`, `approvals.test.ts` ("applies an approved reroute, keeping done milestones")                      |
| Courses and certifications for the student   | `lib/features/learning/recommend.ts`, `data/knowledge/learning.json`  | `learning.test.ts` ("ranks a skill gap from the last job check above a plain interest")                                                           |
| Verified skills from real code               | `lib/features/proof/`, `lib/github-files.ts`                          | `proof.test.ts` ("keeps real snippets and blanks invented ones"), `githubFiles.test.ts`, `VivaRunner.test.tsx`                                    |
| Opportunity matching with reasons            | `lib/features/agent/matching.ts`, `data/knowledge/opportunities.json` | `matching.test.ts` ("scores verified skills higher than self-reported ones"), `learning.test.ts` ("matches open source, competitions and events") |
| Application tracking and reminders           | `lib/features/tracker/`, `lib/telegram.ts`                            | `tracker.test.ts`, `ApplicationTracker.test.tsx`, `telegramSigning.test.ts`, `calendar.test.ts`                                                   |
| Job gap analysis and sprint                  | `lib/features/gap/`, `components/gap/useGapCompiler.ts`               | `gap.test.ts`, `gapPage.test.tsx` ("adds its four-week sprint to the roadmap once")                                                               |
| Resume, LinkedIn and interview practice      | `lib/features/identity/`, `lib/features/interview/`                   | `identity.test.ts` ("keeps skills and education from our records, not from the model"), `interview.test.ts`                                       |
| Readiness and progress tracking              | `lib/features/base-camp/`                                             | `readiness.test.ts`, `baseCampSummary.test.ts`, `BaseCamp.test.tsx`                                                                               |
| Weekly multi-agent cycle, student in control | `lib/features/agent/cycle.ts`, `lib/agents/`                          | `agentCycle.test.ts`, `agentRoute.test.ts` ("returns tool changes and their events"), `tools.test.ts`                                             |
| Career Agent chat with memory                | `lib/agents/context.ts`, `lib/agents/orchestrator.ts`                 | `agentContext.test.ts` ("carries the recent conversation"), `AskCareerOS.test.tsx`                                                                |
| Safe API boundary                            | `lib/api.ts`, `lib/rateLimit.ts`                                      | `api.test.ts` ("never leaks internal error text"), `rateLimit.test.ts`, `resumeImportRoute.test.ts`                                               |
| Resilient AI calls                           | `lib/ai-helpers.ts`, `lib/gemini/`                                    | `aiHelpers.test.ts` ("skips a cooling model on the next request"), `generateJson.test.ts`                                                         |
| Student data stays theirs                    | `lib/store.tsx`, `lib/demo-session.ts`, `firestore.rules`             | `store.test.tsx`, `demoSession.test.tsx` ("restores it exactly on exit"), `firebase.test.ts`                                                      |
| Accessible screens                           | `components/`                                                         | `a11y.test.tsx` (axe-core on every chapter page), `OnboardingForm.test.tsx` (focus on each step)                                                  |

## How CareerOS works

1. **Arrive.** No sign-up. The landing page tells the story of Priya, a student who has just
   finished Class 10; one click opens her journey, or the student starts their own.
2. **Tell it about yourself.** Four short onboarding steps with pick-lists, an optional
   1-minute interest quiz, or a resume to fill everything in.
3. **Try, then choose.** Career Test Drives score how the student thinks; Parallel Futures puts
   two or three paths side by side to age 26, with a brief for parents in their language.
4. **Follow a route.** A dated roadmap for the chosen path, with courses and certifications that
   fit; when milestones slip, the Planner proposes a new route the student approves.
5. **Prove it.** Proof of Work audits the student's own GitHub code and asks a viva on it; only
   then does a skill count as verified.
6. **Get selected.** The Gap Compiler scores the student against a real job description, Resume
   Studio and Interview Coach prepare them, and the tracker keeps every deadline.
7. **Stay on track.** Base Camp plans today and shows readiness; the weekly agent cycle finds
   opportunities and writes the week's plan; Ask CareerOS answers on every page.

## The problem

Career guidance in India is scattered across coaching centres, relatives, YouTube, job portals and
scholarship sites. A Class 10 student picks a stream (MPC / BiPC / CEC…) with little more than
marks and family pressure. A college student collects "skills" on a resume that recruiters no
longer trust. Existing tools are quizzes, job boards or generic chatbots; none of them **follow the
student over time**, involve the **parents who actually decide**, or **verify** what the student can do.

## What makes CareerOS different

The app is told as **nine chapters of one story**, each answering one question the student has.
**Base Camp** is home, and **Ask CareerOS** is one click away on every workspace page.

| Chapter / feature                  | What it does                                                                                                                                                                                                                                                                                                                                                                                                                                    | Why it matters                                                                               |
| ---------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| **Guided onboarding**              | A focused four-step flow (about you, where you are, what you enjoy, your goal) with pick-lists instead of typing: state and city, stage cards, then only the board, stream, degree, branch and year that fit. A **1-minute RIASEC interest quiz** suggests interests, strengths and subjects. Optional **resume import** (PDF or text) pre-fills every step.                                                                                    | Two minutes, no blank forms. Works for a Class 10 student and a final-year engineer alike.   |
| **Career Test Drive**              | A 3-round AI roleplay of a real Indian job (ER night shift, product crisis, audit…), across 12 careers including **emerging** ones such as cybersecurity and climate analysis. The Explorer agent scores _how_ the student thinks: curiosity, reasoning, empathy, composure and creativity.                                                                                                                                                     | Aptitude by **doing**, not self-reported quizzes. It works for a 15-year-old with no resume. |
| **Parallel Futures + Parent Mode** | 2–3 paths compared side by side from today to age 26: exams, ₹ cost, years to first salary, risk, "a day at 25", plus a merge plan of skills useful in every path. Then a **parent brief in English, Hindi or Telugu**, with read-aloud and print, that answers the family's stated worry first.                                                                                                                                                | In India, parents decide. We bring them into the decision.                                   |
| **Career GPS Roadmap**             | Dated milestones for the chosen path. Overdue milestones are flagged and the Planner proposes a **reroute** (before/after diff) that the student approves or rejects.                                                                                                                                                                                                                                                                           | Plans fail. Ours recover instead of guilt-tripping.                                          |
| **Proof of Work**                  | Reads the student's real public GitHub repo, audits it, then runs a **3-question voice viva on their own code**. Skills become **Verified** only if they pass. Snippets are cross-checked against the source so the AI can't quote code that isn't there.                                                                                                                                                                                       | Self-reported skills and AI-generated portfolios are worthless. Verified skills aren't.      |
| **Dream Job Gap Compiler**         | Paste any job description and get a Hireability score, matched and missing skills (verified skills weighted fully), a **4-week sprint**, truthful resume bullets and a portfolio project. One click pushes the sprint into the roadmap.                                                                                                                                                                                                         | Turns "I want that internship" into this week's tasks.                                       |
| **Resume Studio**                  | A print-ready resume, LinkedIn headline and About section, and a 30-second pitch for a target role. The model writes the prose; verified skills and education always come from the student's records.                                                                                                                                                                                                                                           | Honest self-presentation, built from proven work rather than invented claims.                |
| **Interview Coach**                | A five-question mock interview (technical, behavioural with STAR, situational) pitched at the student's real level. Each answer gets a score out of 10, what was good, what to change and a model answer. Past sessions are kept.                                                                                                                                                                                                               | Practice with feedback that is specific and kind, before the real thing.                     |
| **Agent HQ + Application Tracker** | A weekly cycle: Planner (reroute) → Scout (explainable matching over hackathons, competitions, open source, events, scholarships, fellowships and internships, plus optional live Google Search) → Planner (weekly plan) → Advocate (Telegram digest). Every consequential action is a **proposal awaiting approval**. Matches can be **tracked** through saved → applied → interview → offer, with deadline countdowns and Telegram reminders. | Proactive, connected, and the student stays in control.                                      |
| **Base Camp**                      | Home dashboard: journey progress, next chapter and milestone, deadlines, latest interview score, approvals, verified skills, and the eight Career OS areas. **Plan my day** turns 15 min – 2 hr into a short plan the server trims to the time chosen. A **career-readiness score** adds six weighted, explained parts (direction, proven skills, roadmap, applications, interview, resume).                                                    | Answers "what do I do today?" and "how ready am I?" in one screen, honestly.                 |
| **Courses & certifications**       | A curated catalog of courses, certifications and coding-practice sites (NPTEL, SWAYAM, DIKSHA, CS50, freeCodeCamp, Google, AWS, Azure, Kaggle, LeetCode, HackerRank, NISM). A deterministic recommender picks by stage, then by the skill gaps from the last job check, then by interests, and says why.                                                                                                                                        | Learning that fits the student, free first, with no invented links.                          |
| **Ask CareerOS**                   | A floating button on every workspace page that opens the tool-using Career Agent chat. The conversation carries across pages, and the agent remembers the last few messages so follow-up questions work. Hidden on the landing page, public portfolios and onboarding.                                                                                                                                                                          | Help exactly where the student is stuck.                                                     |
| **Safe demos**                     | Demo students never overwrite a real profile: the student's own answers are set aside first, a banner marks the sample, and **Back to my profile** restores them exactly.                                                                                                                                                                                                                                                                       | Judges and families can explore freely without losing work.                                  |
| **Account + public portfolio**     | Optional Google sign-in syncs the journey across devices (the student chooses whether to restore or keep), and a one-click **public portfolio** link shows verified skills and projects to recruiters.                                                                                                                                                                                                                                          | Local-first by default; cloud only when the student wants it.                                |

## Problem statement, point by point

Every bullet of the problem statement, and where CareerOS covers it. In the app, each chapter
names its area, and Base Camp and the landing page show all eight areas with links.

**1. Discover your career: where should I start?**

| Asked for                                          | In CareerOS                                                                                                |
| -------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Career guidance after Class 10 and Intermediate    | Stage-aware onboarding (board, stream, year), Test Drive routes (stream → exam → degree), Parallel Futures |
| Explore streams, courses, degrees and career paths | Curated knowledge base (streams, exams, careers) used by Futures and the agents; Parallel Futures          |
| AI-powered interest and aptitude assessments       | 1-minute RIASEC interest quiz; Career Test Drive scores five aptitudes from how the student acts           |
| Discover emerging careers                          | **Emerging** badge on cybersecurity, climate and data-science test drives; emerging tags in the catalog    |
| Personalised recommendations based on goals        | Interest-based role recommender with reasons; Futures built from the student's own goals                   |

**2. Build your career roadmap: what's next?**

| Asked for                                             | In CareerOS                                                                                    |
| ----------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| Step-by-step roadmaps                                 | Career GPS Roadmap with dated milestones for the chosen path                                   |
| Recommended qualifications, certifications and skills | Roadmap milestones, plus the Courses & certifications card on the Roadmap page                 |
| Milestone tracking, short- and long-term goals        | Milestone status (done / missed), overdue detection, route summary, Base Camp's next milestone |
| Guidance based on current education and experience    | Every prompt receives a compact profile brief: stage, board or branch, year, skills, goals     |
| Alternative pathways and progression                  | Parallel Futures (2–3 paths, a merge plan) and Planner reroutes the student approves           |

**3. Learn & upskill: what should I learn?**

| Asked for                                             | In CareerOS                                                                                             |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Personalised learning recommendations                 | Courses & certifications ranked by stage, skill gaps and interests, each with its reason                |
| Curated courses, certifications and resources         | 14 curated entries with official links (NPTEL, SWAYAM, DIKSHA, CS50, freeCodeCamp, Google, AWS…)        |
| Skill-gap identification and tracking                 | Gap Compiler (missing skills per job), skill graph with verified vs self-reported skills                |
| Daily learning plans and progress monitoring          | **Plan my day** on Base Camp, weekly plans in Agent HQ, journey and readiness scores                    |
| Practical assignments, coding challenges, assessments | Gap sprint deliverables, a code viva in Proof of Work, coding practice (LeetCode, HackerRank, CodeChef) |

**4. Build & showcase: what can I create?**

| Asked for                                      | In CareerOS                                                                              |
| ---------------------------------------------- | ---------------------------------------------------------------------------------------- |
| Project ideas based on skills and interests    | A portfolio project for each target role, from the Gap Compiler                          |
| AI-assisted project planning and guidance      | 4-week sprint with weekly deliverables, pushed into the roadmap in one click             |
| GitHub portfolio and professional profile      | GitHub audit with improvement suggestions; a public portfolio link with verified skills  |
| Open-source contribution opportunities         | Hacktoberfest, GSSoC, Outreachy, LFX Mentorship and Google Summer of Code in the matcher |
| Project documentation and portfolio showcasing | Repository audit with up to three concrete improvements; public portfolio page           |

**5. Discover opportunities: where can I participate?**

| Asked for                                              | In CareerOS                                                                                             |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------- |
| Hackathons and buildathons                             | Smart India Hackathon, MLH, ATL Marathon, Kaggle, Unstop, plus live Google Search when enabled          |
| Ideathons, coding competitions, innovation challenges  | CodeChef Starters, ICPC, the Indian Computing Olympiad, science olympiads, Unstop                       |
| Internships, apprenticeships and live projects         | Google, AICTE, Internshala, startup tracks, Apprenticeship India, Outreachy and LFX projects            |
| Scholarships, fellowships and industry programmes      | NSP, Telangana ePASS, INSPIRE-SHE, Reliance, IAS summer fellowship, Microsoft Learn Student Ambassadors |
| Workshops, bootcamps, conferences, developer events    | GDG DevFest, PyCon India, Techfest IIT Bombay, ISRO YUVIKA                                              |
| Deadlines, eligibility criteria, application reminders | Stage eligibility filter with reasons, deadline urgency, Google Calendar and `.ics`, Telegram reminders |

**6. Build your professional identity: how do I present myself?**

| Asked for                                      | In CareerOS                                                                         |
| ---------------------------------------------- | ----------------------------------------------------------------------------------- |
| AI-powered resume and CV builder               | Resume Studio: a print-ready resume built from the student's records                |
| Resume optimisation for specific opportunities | Resume Studio per target role; truthful resume bullets per job in the Gap Compiler  |
| LinkedIn profile enhancement                   | LinkedIn headline and About section in Resume Studio                                |
| Portfolio and personal website generation      | One-click public portfolio page                                                     |
| Interview preparation and mock interviews      | Interview Coach: five questions at the student's level, scored, with a model answer |
| Feedback on professional readiness             | Career-readiness score with six explained parts; Hireability score per job          |

**7. Get internships & jobs: how do I get selected?**

| Asked for                                    | In CareerOS                                                                                                       |
| -------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| AI-powered internship and job matching       | Explainable matcher (stage, interests, verified skills, urgency); Hireability score per real job                  |
| Role-based skill and eligibility analysis    | Gap Compiler: matched and missing skills per role, verified skills weighted fully                                 |
| Application tracking and deadline reminders  | Application Tracker (saved → applied → interview → offer) with countdowns and Telegram reminders                  |
| Company and industry insights                | Partial: salary ranges, risk and "a day at 25" per path, and the job's own requirements; no live company database |
| Interview preparation and assessment support | Interview Coach and the Proof of Work viva                                                                        |
| Career readiness and placement tracking      | Career-readiness score, tracker pipeline, journey progress                                                        |

**8. Your personal AI career agent: make everything connected**

| Asked for                                                            | In CareerOS                                                                                                            |
| -------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Understand evolving goals                                            | One living profile that every agent reads and updates; the agent can update goals on request                           |
| Proactively recommend learning and opportunities                     | Weekly cycle: Scout matches, Planner writes the week; courses picked from skill gaps                                   |
| Automate discovery and notifications                                 | Agent cycle and Telegram digests and reminders. The cycle runs when the student starts it; a scheduler is future scope |
| Weekly career action plans                                           | Planner's weekly plan with tasks the student ticks off                                                                 |
| Track progress across learning, projects, competitions, applications | Base Camp, readiness score, activity feed across every chapter, tracker                                                |
| AI agents and automation connecting the journey                      | Explorer, Planner, Scout, Advocate and Verifier, coordinated with Gemini function calling                              |
| Keep users in control of decisions and applications                  | Every consequential action is a pending approval; demos never overwrite the student's work                             |

### The ultimate challenge, answered

A student who has just finished Class 10 says: _"I don't know what career to choose, what to
study, which skills to learn, which projects to build, which hackathons to join, where to find
internships or how to get my first job."_ This is Priya's route in CareerOS:

1. **Who am I?** Four short onboarding steps, with the interest quiz if she is unsure.
2. **What fits me?** She test-drives being an ER doctor and a medical illustrator for three minutes each.
3. **Which future?** Both paths side by side to age 26, and a brief for her parents in Telugu.
4. **How do I get there?** A dated roadmap that reroutes when she slips, with courses for her stage.
5. **Which skills and projects?** Courses for her stage now, and a portfolio project for her target role later.
6. **Which hackathons?** Olympiads, ATL Marathon and YUVIKA now; Smart India Hackathon and open source later.
7. **Can I prove it?** Her GitHub code is audited and defended in a viva before a skill counts.
8. **How do I get selected?** A Hireability score per job, a resume and LinkedIn copy, mock interviews.
9. **Who keeps me on track?** An agent team that plans each week and asks before acting.

The same question is a one-tap starter in **Ask CareerOS**, which answers with this route for
the student's own stage and interests.

## Technology stack

| Layer        | Choice                                                                                                              |
| ------------ | ------------------------------------------------------------------------------------------------------------------- |
| App          | Next.js 16 (App Router), React 19, TypeScript (strict)                                                              |
| Styling      | Tailwind CSS 4 with design tokens; Fraunces and Geist fonts; lucide icons                                           |
| Validation   | zod 4 for every request, AI answer and stored record; OpenAPI generated from it                                     |
| AI           | Google Gemini via `@google/genai`: structured output, function calling, Search grounding, PDF input, text-to-speech |
| Data         | Browser `localStorage`; optional Firebase Auth (Google) and Cloud Firestore                                         |
| Integrations | GitHub REST API, Telegram Bot API, Google Calendar links and `.ics` files                                           |
| Quality      | ESLint 9 (size and complexity limits), Prettier, Vitest 4, Testing Library, axe-core, Playwright                    |
| Delivery     | Docker (standalone build) on Google Cloud Run; Vercel mirror; GitHub Actions CI                                     |

## Design decisions

Each significant choice is written up as a short decision record in [`docs/adr`](docs/adr):

1. [The student's profile lives in their browser](docs/adr/0001-local-first-student-profile.md)
2. [The model writes, our code decides](docs/adr/0002-the-model-writes-our-code-decides.md)
3. [One shape for every feature](docs/adr/0003-one-shape-per-feature.md)
4. [Agents are defined once, propose, and wait for the student](docs/adr/0004-agents-propose-students-decide.md)
5. [Quality is enforced by CI, not by review alone](docs/adr/0005-quality-gates.md)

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
  entries from a curated knowledge base of Indian streams, exams, careers, opportunities, courses
  and certifications.
  Opportunity links and deadlines come **only** from the catalog or Google Search grounding
  metadata, never from model text.
- **Multimodal input.** An uploaded resume PDF is sent to Gemini as an inline file part next to
  the prompt, read once, and never stored.
- **Agentic and multi-agent.** Specialist agents (Explorer, Planner, Scout, Verifier, Advocate,
  plus an interview Coach) are defined once in `lib/agents/team.ts`; every feature prompt and the
  weekly cycle start from that definition. The cycle runs Planner → Scout → Planner → Advocate,
  with independent model calls in parallel. The chat agent uses **Gemini function calling** with
  typed, zod-validated tools (`searchKnowledge`, `searchOpportunities`, `updateMilestone`,
  `proposeApproval`…) and the recent conversation as context.
- **Human in the loop.** Agents create `PendingApproval`s. Payloads are re-validated when the
  student approves, so a malformed proposal can never corrupt their plan.
- **Explainable recommendations.** The Scout's matcher is deterministic: stage eligibility,
  interest overlap, **verified vs self-reported** skills and deadline urgency, each with a
  human-readable reason.
- **Voice and multilingual.** Speech input (en-IN / hi-IN / te-IN) for Test Drive answers, viva
  answers, interview answers and chat. Read-aloud uses an installed browser voice when one exists;
  otherwise (typical for Telugu and Hindi on desktop) it streams **Gemini text-to-speech**
  sentence by sentence, prefetching the next chunk while the current one plays.

## How CareerOS meets the judging criteria

Each criterion with the evidence for it, so it can be checked against the code. How the code is
organised and how to extend it is in [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

**Code quality**

- TypeScript strict, zod as the single source of truth for every API body, AI output and stored
  record. No `@ts-ignore`, no `eslint-disable`.
- Each feature follows the same shape: `schemas.ts` (zod) → `prompts.ts` (pure) → `service.ts`
  (server-only) → a thin `app/api/*/route.ts`, with a `use…` hook and small components on the client.
- ESLint enforces maintainability limits **as errors** in `app/`, `components/` and `lib/`:
  cyclomatic complexity ≤ 10, nesting depth ≤ 3, ≤ 4 parameters, functions ≤ 80 lines, files ≤ 250
  lines and no nested ternaries. `npm run lint` fails on any warning, and Prettier keeps formatting
  consistent.
- Deterministic logic (matching, readiness, course picks, the interest quiz, plan trimming) is kept
  in pure functions with the reasons attached, separate from the UI and from the model.

**Security**

- The Gemini, GitHub and Telegram secrets live only in server env vars (Secret Manager in
  production). They are never sent to the client, and they are redacted from logs (`lib/log.ts`).
- Every POST route goes through `withApi` (`lib/api.ts`): per-IP rate limiting, a body cap (256 KB
  by default, 3 MB for resume import; header and actual size), safe JSON parsing, zod validation
  with bounded strings and arrays, and generic error responses. Stack traces and internal messages
  never leak; only explicit `UserFacingError`s are shown.
- **Prompt-injection hygiene:** all user-supplied text (answers, job descriptions, resumes,
  repository code) is wrapped in `<<<label>>>` data blocks, and every system instruction tells the
  model to treat them as untrusted data.
- **Resume import** accepts only real PDFs (checked by file signature) up to 2 MB or plain text.
  Phone numbers and emails are not part of the extraction schema, so they can never be copied.
- Outbound calls are allow-listed (`api.github.com`, `api.telegram.org`, Firebase endpoints in the
  CSP) and use strict username, repo and chat validation, timeouts and byte caps. Rendered links
  must pass `isSafeHttpsUrl` (https only, no credentials, no private hosts).
- **Telegram can only reach linked chats.** Linking returns a chat handle signed with an HMAC of
  the chat id; reminders, test alerts and digests check the signature, so a request cannot make the
  bot message someone else.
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
- Feature routes receive a **compact profile brief**, not the whole profile; only the agent chat
  and weekly cycle take the full profile, because their tools change it. In-flight guards stop
  duplicate submits, and requests abort on unmount. One Gemini client is reused per key.
- The Firebase SDK is loaded lazily, only for students who sign in, so it costs nothing for
  everyone else. Base Camp's summary is computed locally from the profile with no network call.

**Problem statement alignment**

- All eight areas are covered point by point (see [the table above](#problem-statement-point-by-point)),
  and each chapter names the area it serves.
- The ultimate challenge, a lost Class 10 student, is the landing page's story, a demo persona
  (Priya) and a one-tap question in the agent chat.
- Built for Indian students: boards and streams, Indian exams and schemes, ₹ costs, and parent
  briefs in English, Hindi and Telugu.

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

## Testing

```bash
npm test                # Vitest: 543 tests across 81 files
npm run test:e2e        # Playwright: 34 browser tests, axe included (after npm run build)
npm run test:coverage   # the same, failing if lib/ drops below 90% coverage (80% branches)
npm run check           # lint + format check + typecheck + tests with coverage + build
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
- onboarding steps, stage pick-lists and branch composition, step focus, the interest quiz
- Base Camp's summary and readiness score, course recommendations, the eight-area map
- demo safety: a demo never overwrites the student's profile, and exit restores it exactly
- hydration safety for locale-dependent times
- Firebase config, portfolio mapping and the account panel, with Firebase mocked
- store persistence and corruption recovery
- component tests for key interactive UI (onboarding, resume import, Base Camp, Ask CareerOS,
  interview, resume, tracker, approvals and more)
- **Playwright browser tests** (`tests/e2e`): a new student through every onboarding step, demo
  safety, Ask CareerOS and axe with colour contrast on twelve pages, on desktop and a phone
- the OpenAPI contract, which fails if a route or schema changes without the document
- **automated accessibility checks with axe-core** on the app shell, Base Camp, the onboarding
  flow, the interest quiz, the Ask CareerOS panel and all eight chapter pages
- the Career Agent orchestrator and the `/api/agent` handler, generateJSON's repair path, signed
  Telegram chat handles, and back-to-back profile saves that must not overwrite each other

CI (`.github/workflows/ci.yml`) runs lint, typecheck, tests with the coverage gate and a production
build on every push and pull request.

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
lib/career-areas.ts  the problem statement's eight areas, mapped to chapters
lib/demo-session.ts  keeps the student's own profile safe while a demo is open
data/knowledge/      curated streams, exams, careers, opportunities, courses and certifications
docs/ARCHITECTURE.md how the code is organised and how to add a feature
docs/adr/            decision records for the main design choices
docs/api/            the OpenAPI 3.1 contract, generated from the route schemas
docs/testing/        what each kind of test covers, and what is not covered
tests/e2e/           Playwright browser journeys and axe checks (playwright.config.ts)
firestore.rules      Firestore security rules for synced journeys and public portfolios
tests/               Vitest unit and component tests
```

## Limitations

Said plainly, so nothing here is oversold:

- **Curated catalog.** Opportunities, courses and exams come from a hand-checked list of about
  75 entries. Dates change every year, so the app shows the usual window and asks the student to
  confirm on the official site. Live Google Search adds fresh leads when switched on.
- **Local-first by default.** Without sign-in the journey lives in one browser. Google sign-in and
  cloud sync are optional and only run where the `FIREBASE_*` settings are configured.
- **Proof of Work checks understanding, not account ownership.** A skill is verified by a viva on
  the repository's code; tying it to the student's own GitHub account needs GitHub sign-in.
- **Agents run when asked.** The weekly cycle runs when the student starts it; a scheduler for
  fully automatic digests is future scope.
- **Rate limiting is per server instance**, in memory. Several Cloud Run instances each keep their
  own count, and the platform's own limits sit in front.
- **AI output can be wrong.** Everything consequential is a proposal the student approves, and
  facts come from the catalog or search sources, not from model text.

## Scalability and future scope

- Stateless server: Cloud Run scales horizontally, and Firestore already holds synced journeys
  and portfolios. School and counsellor dashboards can build on the same data with
  role-based rules.
- **Cloud Scheduler** can trigger the weekly agent cycle and deadline reminders server-side, for
  truly autonomous digests.
- Live voice conversation for onboarding and the Interview Coach (talk-back mode), and more Indian
  languages.
- GitHub sign-in for Proof of Work, so a verified skill is also tied to the student's own GitHub
  account (today the viva on the code is the check).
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
