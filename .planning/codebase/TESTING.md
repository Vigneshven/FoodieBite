---
last_mapped_commit: d610db12502d3906d6db994e90071dd4e687d65e
last_mapped_at: 2026-12-06
---
# Testing Patterns

**Analysis Date:** 2026-12-06

## Test Framework

**Runner:**
- Not detected. No Jest/Vitest/Playwright/Cypress config files were found at repo root or in `backend/` (checked for `jest.config.*`, `vitest.config.*`, `playwright.config.*`, `cypress.config.*`).
- No `test` script exists in root `package.json` or `backend/package.json`.

**Assertion Library:**
- Not detected.

**Run Commands:**
```bash
# Not configured in this repository.
# Root package.json scripts: dev, build, start, lint (package.json)
# Backend package.json scripts: server/start/build/prisma:* only (backend/package.json)
```

## Test File Organization

**Location:**
- No first-party `*.test.*` or `*.spec.*` files were found outside `node_modules`/dependency trees.
- Matches for `*.test.*` during scan were dependency files under `backend/node_modules/**` (example: `backend/node_modules/fast-uri/test/parse.test.js`) and are not project tests.

**Naming:**
- No project naming convention established (no first-party test files).

**Structure:**
```
Not applicable (no test directories/files detected in app/, component/, api/, backend/ outside dependencies).
```

## Test Structure

**Suite Organization:**
```typescript
// Not detected in this codebase.
// No first-party test suites (describe/it/test) found in tracked source areas.
```

**Patterns:**
- Setup pattern: Not detected.
- Teardown pattern: Not detected.
- Assertion pattern: Not detected.

## Mocking

**Framework:** Not detected.

**Patterns:**
```typescript
// Not detected.
// No vi/jest/mock/stub usage found in first-party source.
```

**What to Mock:**
- Not established. Based on architecture, future tests would likely need mocks for Prisma (`backend/lib/prisma.ts`), Redis/BullMQ (`backend/lib/redis`, `backend/queues/*`), email/notification side effects, and `fetch`/cookies in frontend API/server code (`api/*`, `app/(admin)/layout.tsx`).

**What NOT to Mock:**
- Not established.

## Fixtures and Factories

**Test Data:**
```typescript
// Not detected.
```

**Location:**
- No fixtures/factories directory detected.

## Coverage

**Requirements:** None enforced (no coverage tooling/config/scripts detected).

**View Coverage:**
```bash
# Not configured.
```

## Test Types

**Unit Tests:**
- Not used.

**Integration Tests:**
- Not used.

**E2E Tests:**
- Not used (no Playwright/Cypress setup).

## Manual/Scripted Checks Present (Not Automated Tests)

**Ad-hoc queue scripts:**
- `backend/testEmailQueue.ts` is a manual script that enqueues an email job, inspects queue counts/state, and logs results; it is not an automated test and has no assertions.
- `backend/testNotificationQueue.ts` and `backend/cleanEmailQueue.ts` exist in `backend/` (script-style utilities by name/location), indicating queue behavior is currently exercised manually.

**Practical implication:**
- Behavior verification appears to rely on manual local runs (`npm run dev`, `npm run server`), direct endpoint checks, and queue/worker logs rather than repeatable automated test suites.

## Common Patterns

**Async Testing:**
```typescript
// Not detected.
```

**Error Testing:**
```typescript
// Not detected.
```

## What a Test Harness Would Need (Recommended for This Repo)

**Frontend (Next.js App Router + React + TS):**
- Add a unit/integration runner such as Vitest or Jest configured for React/TSX and path alias `@/*` (`tsconfig.json`).
- Add React Testing Library + `jsdom` for component tests under `component/**` and route-segment UI tests under `app/**`.
- Add API module tests for `api/*.ts` with `fetch` mocking and cookie/credential assertions (`api/api.ts`, `api/ai/api.ts`, `api/notification/api.ts`).
- Add E2E coverage (Playwright recommended for Next.js) for auth/role-guard flows (`app/(admin)/layout.tsx`, `app/(customer)/*`, login/register flows).

**Backend (Express + Prisma + BullMQ + Redis + SSE):**
- Add a backend test runner (Vitest/Jest) with TS support and `@/backend/*` alias resolution (`backend/tsconfig.json`).
- Add unit tests for controllers/services with mocked Prisma/Redis/queue producers (`backend/controller/**`, `backend/service/**`, `backend/model/**`).
- Add integration tests for route + middleware behavior (auth cookie parsing, role checks, validation/error shapes) using supertest-style HTTP tests against Express routers (`backend/route/**`, `backend/middleware/requireAuth.tsx`).
- Add queue/worker tests with mocked BullMQ/Redis or a test Redis instance; verify retry/backoff config and job handlers (`backend/queues/notificationQueue.ts`, `backend/workers/notificationWorkers.ts`).
- Add SSE stream tests for AI message endpoint behavior (`backend/controller/ai/aiController.ts`, `backend/utils/sse.ts` referenced by import).

**Cross-cutting setup needs:**
- Separate `.env.test` handling and deterministic test secrets/URLs (do not use real secrets; see root `.env.example`, `backend/.env.example`).
- Test database strategy for Prisma (isolated schema/database, migrate/reset per suite) using `backend/prisma/schema.prisma`.
- CI scripts to run lint + frontend tests + backend tests; currently only lint/build/dev scripts exist.

---

*Testing analysis: 2026-12-06*
