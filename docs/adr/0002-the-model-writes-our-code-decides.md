# ADR 0002: The model writes, our code decides

- Status: Accepted
- Date: 2026-12-02

## Context

Students and parents act on what CareerOS says: which stream, which exam, which application. A
language model can invent a scholarship, a deadline or a skill the student never proved, and
its answers vary between runs.

## Decision

Anything that is a fact or a number is decided by deterministic, tested code; Gemini writes the
words around it.

- Matching, readiness, course picks, the interest quiz and plan budgets are plain functions that
  return their reasons (`lib/features/*`).
- Opportunity links and deadlines come only from the curated catalog or Google Search grounding
  metadata, never from model text.
- Verified skills and education in Resume Studio come from the student's records.
- Every model answer is validated against a zod schema, repaired once, and otherwise treated as
  unavailable (503).

## Consequences

- Recommendations are explainable and the same every time; tests can pin them down.
- Most features keep working without the model, and none can show an invented link.
- The catalog has to be curated by hand and checked for freshness.
