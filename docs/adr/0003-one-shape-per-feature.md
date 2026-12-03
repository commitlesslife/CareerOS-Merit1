# ADR 0003: One shape for every feature

- Status: Accepted
- Date: 2026-12-02

## Context

CareerOS has about a dozen AI features built quickly. Without a shared structure, each one would
validate, prompt, call the model and handle errors in its own way, and a reader would have to
learn every feature separately.

## Decision

Every AI feature has the same five parts:

1. `lib/features/<feature>/schemas.ts`: zod for the request and the model's answer.
2. `prompts.ts`: the system instruction (from the shared agent identity) and a pure prompt builder.
3. `service.ts`: `server-only`; calls `generateJSON`, then applies the rules the model can miss.
4. `app/api/<feature>/route.ts`: `withApi(RequestSchema, service)`, with no logic of its own.
5. A `use<Feature>` hook for request state, and small components that only render.

`withApi` (`lib/api.ts`) gives every route the same rate limit, body cap, validation and error
shape. The OpenAPI contract is generated from the same request schemas.

## Consequences

- Reading one feature teaches all of them; reviews focus on the logic, not the plumbing.
- Prompts and services are unit-tested without a server; routes need almost no tests of their own.
- A new feature is a checklist (see `docs/ARCHITECTURE.md`), not a design exercise.
