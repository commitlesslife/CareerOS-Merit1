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

Each bullet under these areas is mapped one by one in the README's
[problem statement, point by point](../README.md#problem-statement-point-by-point) section.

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
