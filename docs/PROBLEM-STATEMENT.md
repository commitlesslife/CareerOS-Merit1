# CareerOS against the problem statement

The brief for **PromptWars × InTheLoop: AI-Powered Career OS**, quoted, and next to each part
the live page that shows it, the API route behind it and the tests that prove it. Every link
opens the live app with a demo student already loaded.

Live app: https://careeros-merit-314990470691.asia-southeast1.run.app ·
Mirror: https://careeros-merit.vercel.app

> _"Build an AI-Powered Career OS — a personalised, intelligent career ecosystem that helps
> individuals discover their potential, make informed career decisions, build relevant skills,
> gain practical experience and achieve their professional aspirations."_

## The eight areas

| Area, as written in the brief                                                                                                                                   | Try it live                                                                                                                                                                                                                                                                                               | API route                                               | Tests (`tests/`)                                                                                                       |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| **1. Discover Your Career – Where Should I Start?** _"Help students and individuals understand their interests, abilities and potential career opportunities."_ | [Test Drive](https://careeros-merit-314990470691.asia-southeast1.run.app/test-drive?demo=priya) · [Parallel Futures](https://careeros-merit-314990470691.asia-southeast1.run.app/futures?demo=priya) · [interest quiz in onboarding](https://careeros-merit-314990470691.asia-southeast1.run.app/onboard) | `/api/test-drive`, `/api/futures`, `/api/resume-import` | `interestQuiz.test.tsx`, `testDrive.test.ts`, `testDriveRoute.test.ts`, `futures.test.ts`, `resumeImportRoute.test.ts` |
| **2. Build Your Career Roadmap – What's Next?** _"Turn career aspirations into a clear, actionable roadmap."_                                                   | [Roadmap](https://careeros-merit-314990470691.asia-southeast1.run.app/roadmap?demo=arjun)                                                                                                                                                                                                                 | `/api/roadmap`                                          | `roadmapService.test.ts`, `milestones.test.ts`, `approvals.test.ts`                                                    |
| **3. Learn & Upskill – What Should I Learn?** _"Help individuals acquire the skills required to achieve their career goals."_                                   | [Courses & certifications on the Roadmap](https://careeros-merit-314990470691.asia-southeast1.run.app/roadmap?demo=arjun) · [Plan my day](https://careeros-merit-314990470691.asia-southeast1.run.app/base-camp?demo=arjun)                                                                               | `/api/today-plan`, `/api/gap`                           | `learning.test.ts`, `baseCampSummary.test.ts`, `gap.test.ts`                                                           |
| **4. Build & Showcase – What Can I Create?** _"Help students transform theoretical knowledge into practical experience."_                                       | [Proof of Work](https://careeros-merit-314990470691.asia-southeast1.run.app/proof?demo=arjun)                                                                                                                                                                                                             | `/api/proof`                                            | `proof.test.ts`, `github.test.ts`, `githubFiles.test.ts`, `VivaRunner.test.tsx`                                        |
| **5. Discover Opportunities – Where Can I Participate?** _"Create a unified discovery platform for opportunities beyond traditional academics."_                | [Opportunity radar in Agent HQ](https://careeros-merit-314990470691.asia-southeast1.run.app/agent?demo=arjun)                                                                                                                                                                                             | `/api/agent/cycle`                                      | `matching.test.ts`, `knowledge.test.ts`, `OpportunityList.test.tsx`, `calendar.test.ts`                                |
| **6. Build Your Professional Identity – How Do I Present Myself?** _"Help individuals become professionally ready and visible."_                                | [Resume Studio](https://careeros-merit-314990470691.asia-southeast1.run.app/resume?demo=arjun) · [Interview Coach](https://careeros-merit-314990470691.asia-southeast1.run.app/interview?demo=arjun)                                                                                                      | `/api/identity`, `/api/interview`, `/api/parent-brief`  | `identity.test.ts`, `interview.test.ts`, `parents.test.ts`, `ResumeStudio.test.tsx`                                    |
| **7. Get Internships & Jobs – How Do I Get Selected?** _"Bridge the gap between learning and employment."_                                                      | [Gap Compiler](https://careeros-merit-314990470691.asia-southeast1.run.app/gap?demo=arjun) · [Application tracker](https://careeros-merit-314990470691.asia-southeast1.run.app/agent?demo=arjun) · [Career readiness](https://careeros-merit-314990470691.asia-southeast1.run.app/base-camp?demo=arjun)   | `/api/gap`, `/api/telegram`                             | `gapPage.test.tsx`, `tracker.test.ts`, `readiness.test.ts`, `telegramSigning.test.ts`                                  |
| **8. Your Personal AI Career Agent – Make Everything Connected** _"Go beyond individual tools and build an intelligent career ecosystem."_                      | [Agent HQ](https://careeros-merit-314990470691.asia-southeast1.run.app/agent?demo=arjun) · Ask CareerOS on every page                                                                                                                                                                                     | `/api/agent`, `/api/agent/cycle`                        | `agentCycle.test.ts`, `agentRoute.test.ts`, `agentContext.test.ts`, `tools.test.ts`                                    |

Each bullet under these areas is mapped one by one in
[every bullet, point by point](#every-bullet-point-by-point) below.

## Every bullet, point by point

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

| Asked for                                                            | In CareerOS                                                                                                                                                                                            |
| -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Understand evolving goals                                            | One living profile that every agent reads and updates; the agent can update goals on request                                                                                                           |
| Proactively recommend learning and opportunities                     | Weekly cycle: Scout matches, Planner writes the week; courses picked from skill gaps                                                                                                                   |
| Automate discovery and notifications                                 | Agent cycle and Telegram digests and reminders; a two-way Assistant bot answers `/hackathons` and career questions in Telegram. The cycle runs when the student starts it; a scheduler is future scope |
| Weekly career action plans                                           | Planner's weekly plan with tasks the student ticks off                                                                                                                                                 |
| Track progress across learning, projects, competitions, applications | Base Camp, readiness score, activity feed across every chapter, tracker                                                                                                                                |
| AI agents and automation connecting the journey                      | Explorer, Planner, Scout, Advocate and Verifier, coordinated with Gemini function calling                                                                                                              |
| Keep users in control of decisions and applications                  | Every consequential action is a pending approval; demos never overwrite the student's work                                                                                                             |

## The expected deliverables

| The brief asks every team to demonstrate                  | Where it is                                                                                                                           |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| 1. A clearly identified career-related problem.           | README, [The problem](../README.md#the-problem): stream choice by marks and family pressure, unverified skills, scattered information |
| 2. An innovative AI-powered Career OS solution.           | Career Test Drives, Parallel Futures with a parent brief, a roadmap that reroutes, viva-verified skills                               |
| 3. A functional working prototype.                        | The two live links above; every page works with the demo students                                                                     |
| 4. Personalised recommendations or intelligent workflows. | Explainable role, course and opportunity matching; the weekly agent cycle; Plan my day                                                |
| 5. Meaningful AI integration and automation.              | Gemini structured output, function calling with typed tools, Google Search grounding, PDF input, text-to-speech, Telegram digests     |
| 6. A GitHub repository with implementation details.       | This repository: [architecture](ARCHITECTURE.md), [security](../SECURITY.md), tests and CI                                            |
| 7. A live demonstration and product presentation.         | The live app and the README's 3-minute tour for judges                                                                                |
| 8. The potential for real-world adoption and scalability. | Stateless Cloud Run, optional Firestore sync, three Indian languages; README, Scalability and future scope                            |

## The ultimate challenge

> _"I don't know what career to choose. I don't know what to study, which skills to learn, which
> projects to build, which hackathons to participate in, where to find internships or how to get
> my first job."_

Open [Ask CareerOS](https://careeros-merit-314990470691.asia-southeast1.run.app/base-camp?demo=priya),
tap that question, and the Career Agent answers with the whole route for Priya, a student who has
just finished Class 10. The README walks through the same route step by step.
