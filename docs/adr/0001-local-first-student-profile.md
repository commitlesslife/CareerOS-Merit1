# ADR 0001: The student's profile lives in their browser

- Status: Accepted
- Date: 2026-12-02

## Context

The users are school and college students, often on shared or low-end phones, and many will try
CareerOS before trusting it with an account. A career plan also holds personal details: marks,
family worries, goals. A login wall before any value would lose most of them, and a server
database would make every student's data our liability.

## Decision

Keep one zod-validated profile object in `localStorage` (`lib/store.tsx`). The server is
stateless: each request carries what it needs, usually a compact profile brief, and returns a
result. Google sign-in with Firestore sync is optional and off unless configured.

## Consequences

- No login is needed to use any feature, and nothing leaves the device without sign-in.
- The API scales horizontally on Cloud Run with no session store.
- A profile is per browser until the student signs in; this is listed as a limitation.
- Every change goes through the store (`updateProfile`, `recordActivity`) so saves made after an
  `await` build on the latest profile rather than a stale copy.
