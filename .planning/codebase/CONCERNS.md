---
last_mapped_commit: d610db12502d3906d6db994e90071dd4e687d65e
last_mapped_at: 2026-12-06
---
# Codebase Concerns

**Analysis Date:** 2026-12-06

## Tech Debt

**Empty invitation-acceptance queue/worker stubs are tracked as source files:**
- Issue: `backend/queues/invitationAcceptanceQueue.ts` and `backend/workers/invitationAcceptanceWorker.ts` are 0-byte tracked files. The schema still defines `invitation_acceptance_jobs` (`backend/prisma/schema.prisma:184-221`) and `restaurant_onboarding_status.acceptance_processing` (`backend/prisma/schema.prisma:144`), but there is no queue producer, worker implementation, or route wiring.
- Files: `backend/queues/invitationAcceptanceQueue.ts`, `backend/workers/invitationAcceptanceWorker.ts`, `backend/prisma/schema.prisma`, `backend/model/authModel.ts`
- Impact: The onboarding model implies an async acceptance pipeline that does not exist. Future work may enqueue jobs that never run, leaving invitations/customers stuck or creating dead schema surface to maintain.
- Fix approach: Either implement the BullMQ queue+worker+producer end-to-end (mirroring `backend/queues/emailQueue.ts` + `backend/workers/emailWorkers.ts`) and wire it into invitation acceptance, or delete the unused model/enum state and the stub files in one migration.

**Duplicated frontend component trees (`component/` vs `components/`):**
- Issue: The app uses two component roots: 165 files under `component/` and 18 under `components/`. Only `components/ui/` holds shadcn primitives while feature code lives under `component/`.
- Files: `component/`, `components/ui/`, imports across `app/` and `component/` (e.g. `component/customer/ai-assistent/AIAssistent.tsx` imports from `@/components/ui/*`)
- Impact: New contributors place files in the wrong tree, imports drift (`@/component` vs `@/components`), and refactors miss duplicates. The misspelled folder name `component/customer/ai-assistent/` also bakes in the inconsistency.
- Fix approach: Consolidate on one convention (recommended: keep `components/` as the single root, move feature folders under `components/features/*` or keep `components/ui` + `components/<domain>`), update TS path usage, and add a lint/check to block new files under the old path.

**Schema relation duplication on acceptance jobs:**
- Issue: `customers` declares both `acceptanceJobs` and `invitationAcceptanceJobs` relations to `invitation_acceptance_jobs`, and `invitation_acceptance_jobs` carries both `user` and a dangling `customers`/`customersId` relation (`backend/prisma/schema.prisma:22-25`, `backend/prisma/schema.prisma:193-219`).
- Files: `backend/prisma/schema.prisma`
- Impact: Confusing ORM API surface, risk of writing/reading the wrong relation, and extra nullable FK (`customersId`) that can drift from `userId`.
- Fix approach: Pick one relation name per direction, drop the unused `customers`/`customersId` fields, regenerate Prisma client, and add a migration.

**No request validation/schema layer on most endpoints:**
- Issue: Controllers manually parse `req.body`/`req.query`/`req.params` with ad-hoc checks; Zod is a dependency but only used for AI tool params (`backend/tools/restaurant/restaurantTool.ts` uses `*Params` schemas). No shared validation middleware.
- Files: `backend/controller/authController.tsx`, `backend/controller/admin/restaurantController.ts`, `backend/controller/admin/customerController.ts`, `backend/controller/restaurantOwner/restaurantController.ts`, `backend/controller/restaurantOwner/menuController.ts`, `backend/package.json`
- Impact: Inconsistent error shapes, easy-to-miss edge cases (e.g. numeric query parsing, string trimming, enum casing), and higher regression risk when adding fields.
- Fix approach: Introduce Zod request schemas per route (body/query/params), a small `validateRequest` middleware, and return typed parsed data to controllers.

**Dead/commented code and debug logging in production paths:**
- Issue: Large commented blocks and `console.log`/`console.error` debugging remain in workers/controllers (e.g. commented email job body `backend/workers/emailWorkers.ts:10-25`, commented response blocks `backend/controller/ai/aiController.ts:86-127`).
- Files: `backend/workers/emailWorkers.ts`, `backend/workers/notificationWorkers.ts`, `backend/controller/ai/aiController.ts`, `backend/controller/authController.tsx`
- Impact: Noise in logs, harder-to-read handlers, and risk of re-enabling stale code paths during edits.
- Fix approach: Replace `console.*` with a structured logger (pino/winston) with levels, remove commented-out blocks, and gate verbose AI event logging behind `NODE_ENV !== 'production'`.

## Known Bugs

**Admin notification unread count is double-counted / stale:**
- Symptoms: Admin header fetches unread count on mount and also opens its own notification SSE stream that increments count on every event; the page also renders `NotificationDropDown` which fetches/streams the same data. Count can drift upward and diverge from the dropdown's state.
- Files: `component/admin/AdminHeader.tsx:22-52`, `component/admin/AdminHeader.tsx:73`, `component/NotificationDropdown.tsx:34-87`
- Trigger: Open any admin page as an admin and receive notifications; observe badge/state updates.
- Workaround: Rely on the dropdown list as the source of truth and ignore the header-local counter.
- Fix approach: Lift notification state into one provider/hook (single fetch + single EventSource) and pass count/list to both header badge and dropdown; remove the duplicate `useEffect` in `component/admin/AdminHeader.tsx`.

**Notification SSE error handler never attaches (nested under message handler):**
- Symptoms: `eventSource.onerror` is registered inside the `"notifications"` event listener, so connection errors before the first notification are not handled; after the first notification, multiple handlers accumulate.
- Files: `api/notification/api.ts:18-37`
- Trigger: Start the notification stream when the backend is down/unreachable or after network interruption before any event.
- Workaround: Refresh the page to recreate the EventSource.
- Fix approach: Move `eventSource.onerror`/`onopen` registration outside the `addEventListener("notifications", ...)` callback and add reconnection/backoff or a close+retry strategy.

**CORS/credential config is hardcoded to localhost:**
- Symptoms: Browser calls from any non-`http://localhost:3000` origin fail CORS; cookies are not sent cross-origin in deployed environments.
- Files: `backend/server.ts:14`, `api/api.ts:3`, `api/ai/api.ts:9`, `api/notification/api.ts:3`, `api/restaurantOwner/api.ts:16`, `api/admin/*/api.ts`
- Trigger: Deploy frontend/backend on different hosts or ports.
- Workaround: Run both on localhost with the hardcoded ports.
- Fix approach: Read allowed origin(s) from env (`FRONTEND_URL`/`CORS_ORIGIN`), validate against an allowlist, and centralize `BASE_URL` handling with a runtime-safe default for server/client contexts.

**Login blocks invited owners but registration sets a different initial status:**
- Symptoms: `createCustomer` stores restaurant owners as `pending_invitation` (`backend/model/authModel.ts:63`), while login blocks owners in `["pending_invitations", "invited"]` (`backend/controller/authController.tsx:185`). The string mismatch (`pending_invitation` vs `pending_invitations`) means the intended block relies on the wrong value.
- Files: `backend/model/authModel.ts:62-64`, `backend/controller/authController.tsx:183-192`, `backend/prisma/schema.prisma:140-149`
- Trigger: Register as `restaurant_owner`, then attempt login before/after invitation flows.
- Workaround: None in UI; behavior is inconsistent by path.
- Fix approach: Use a single enum/source constant for onboarding statuses, fix the typo (`pending_invitations`), and cover the register→invite→accept→login transitions with integration tests.

## Security Considerations

**No rate limiting / brute-force protection on auth or public endpoints:**
- Risk: Credential stuffing on `/api/auth/login`, invitation-token guessing on `/api/auth/accept-restaurant-invitation`, and abuse of AI/message endpoints.
- Files: `backend/server.ts`, `backend/route/authRoutes.ts`, `backend/route/ai/aiRoutes.ts`, `backend/controller/utils/rateLimitError.ts` (error classifier exists, but no limiter middleware)
- Current mitigation: Passwords are bcrypt-hashed (`backend/controller/authController.tsx:53`, `backend/controller/authController.tsx:157`); JWT is httpOnly (`backend/controller/authController.tsx:205-211`).
- Recommendations: Add rate limiting middleware (e.g. express-rate-limit / Redis-backed limiter) per-IP and per-account for auth, per-user for AI send-message, and lockout/cooldown on repeated failures.

**JWT secret/config fails at request time, not startup:**
- Risk: Misconfigured deployments accept traffic until the first auth/login call, returning 500s and leaking operational details in logs.
- Files: `backend/controller/authController.tsx:193-199`, `backend/middleware/requireAuth.tsx:31-37`
- Current mitigation: Handlers check for missing secret and return 500.
- Recommendations: Validate required env (`JWT_SECRET`, `DB_URL`, `REDIS_*`, `FRONTEND_URL`) at process startup (`backend/server.ts` / `backend/config/env`) and fail fast.

**Invitation tokens are returned in URL query params:**
- Risk: Tokens in query strings can leak via browser history, logs, referrers, and copied links.
- Files: `backend/controller/admin/restaurantController.ts:253-276`, `backend/route/authRoutes.ts:9` (accept endpoint), frontend accept page under `app/(public)/restaurant/invitation/accept/`
- Current mitigation: Tokens are random (`generateInvitationToken`) and stored hashed (`backend/model/authModel.ts:73-104`); invitations expire.
- Recommendations: Prefer a short-lived one-time code entered via POST form, or keep token but use POST-only acceptance from a page that immediately strips the query param (history.replaceState) and never logs it; add audit logging and single-use enforcement.

**SSE stream has no explicit authorization beyond "authenticated user" and no origin/rate controls:**
- Risk: Any authenticated user can hold long-lived SSE connections; combined with no rate limits this enables connection exhaustion. Notification stream endpoint is unauthenticated by role (any role can connect) which is fine if intended, but should be explicit.
- Files: `backend/route/notification/notificationRoutes.ts:12-18`, `backend/controller/notification/notificationController.tsx:13-71`
- Current mitigation: `requireAuth` checks JWT and user status (`backend/middleware/requireAuth.tsx`).
- Recommendations: Add per-user connection limits, idle/total duration caps, and explicit role policy (or document that all roles are allowed); enforce `SameSite/Origin` checks for cookie-authenticated SSE.

**File uploads trust multer field names but validation/sanitization rules are unclear:**
- Risk: Malicious file types/content, oversized uploads, or path traversal via filenames if storage uses original names.
- Files: `backend/route/restaurantOwner/restaurantOwnerRoutes.ts:35-55`, `backend/middleware/restaurantUploads.ts` (referenced), `backend/middleware/menuItemUploads.ts` (referenced), `backend/controller/restaurantOwner/restaurantController.ts:28-41`
- Current mitigation: Controller checks presence of `logo`/`image` for restaurant create.
- Recommendations: Enforce MIME/type allowlist, max file size, randomized filenames, and storage outside executable paths; validate image dimensions/content where appropriate.

**Secrets/config files exist (contents not reviewed):**
- Risk: Accidental commit/leak of real credentials.
- Files: `.env` (exists), `.env.example` (exists), `backend/.env` (exists), `backend/.env.example` (exists)
- Current mitigation: `.gitignore` ignores `.env*` but unignores `!.env.example` (`.gitignore:33-35`); `*.pem` is ignored.
- Recommendations: Confirm `.env` files are not tracked (`git ls-files`), keep only `.env.example` templates with placeholder values, and add a pre-commit/CI secret scan.

## Performance Bottlenecks

**Duplicate/unindexed notification polling pattern in frontend:**
- Problem: Each notification consumer performs an initial fetch and opens an EventSource; admin header does this twice (header + dropdown component).
- Files: `component/admin/AdminHeader.tsx:24-52`, `component/NotificationDropdown.tsx:34-68`, `api/notification/api.ts:18-37`
- Cause: State is local to components with no shared store/provider.
- Improvement path: Single notification context/store with one EventSource and shared query cache; use `visibilitychange` to refetch unread count instead of parallel streams.

**Restaurant listing issues N+1-style count+list with duplicated where clauses:**
- Problem: `getAllRestaurants` builds the same `where` twice for `findMany` and `count`.
- Files: `backend/model/admin/restaurantModel.ts:63-117`
- Cause: Manual duplication.
- Improvement path: Reuse one `where` object for both queries (minor) and add DB indexes aligned to filters (`status`, `createdAt`, `name`, `category` as needed).

**SSE + Redis pub/sub per process without backpressure/cleanup guarantees:**
- Problem: Each connected client subscribes through the shared Redis subscriber handler; disconnected clients rely on `close` event cleanup.
- Files: `backend/controller/notification/notificationController.tsx:34-70`, `backend/lib/notificationPubSub.ts:9-30`
- Cause: Single subscriber with per-request message handler; no cap on listeners or dead-connection pruning beyond close callback.
- Improvement path: Track listener counts, enforce per-user max sockets, add server-side heartbeat timeout, and consider a shared in-process fanout that subscribes to Redis once.

**AI message flow is synchronous and unbounded in response size/latency:**
- Problem: `sendMessage` iterates the full agent stream before returning; controller holds an HTTP/SSE response open with no timeout/size guard.
- Files: `backend/service/ai/aiService.ts:53-107`, `backend/controller/ai/aiController.ts:36-129`
- Cause: No max message length, no model timeout, no per-user concurrency limit.
- Improvement path: Add request body size/max prompt length, server-side timeout/abort signal, per-user concurrency/rate limits, and persist conversation messages durably instead of relying only on session events.

## Fragile Areas

**Owner onboarding state machine is spread across controller/model/schema:**
- Files: `backend/controller/admin/restaurantController.ts`, `backend/model/admin/restaurantModel.ts:196-303`, `backend/model/authModel.ts:50-135`, `backend/controller/authController.tsx:85-192`, `backend/prisma/schema.prisma:140-149`
- Why fragile: Status transitions (`pending_invitation` → `invited` → `profile_pending` → `pending_review` → `completed/rejected`) are encoded as string literals in multiple files; one typo already exists (`pending_invitations` check).
- Safe modification: Centralize allowed transitions in one module/enum map and reuse it in model/controller tests; add DB-level constraints where possible.
- Test coverage: No automated tests found for onboarding flows.

**Notification delivery depends on Redis pub/sub plus DB write with best-effort publish:**
- Files: `backend/workers/notificationWorkers.ts:13-37`, `backend/lib/notificationPubSub.ts:5-30`, `backend/controller/notification/notificationController.tsx:34-58`
- Why fragile: Worker swallows publish errors after DB insert (`notificationWorkers.ts:25-27`), so users miss real-time updates with no retry/reconciliation path. Subscriber errors close the SSE stream.
- Safe modification: Make publish retryable (or outbox pattern), and have clients periodically refetch unread count/history on reconnect.
- Test coverage: No tests for worker/SSE/pub-sub behavior.

**Auth/role guard is split between backend middleware and frontend RoleGuard with different data sources:**
- Files: `backend/middleware/requireAuth.tsx`, `backend/middleware/requireRole.tsx`, `component/auth/RoleGuard.tsx`, `app/(admin)/admin/layout.tsx`, `app/(restaurantowner)/restaurant/layout.tsx`
- Why fragile: Frontend RoleGuard fetches current user via cookie but admin/owner layouts do not enforce it; backend admin routes are protected but UI routes/layouts are inconsistent.
- Safe modification: Apply `RoleGuard` (or equivalent server-side check) in `app/(admin)/admin/layout.tsx` and `app/(restaurantowner)/restaurant/layout.tsx`; keep backend as source of truth.
- Test coverage: No route-guard tests.

**AI agent tool surface can return broad data based on loose name matching:**
- Files: `backend/model/ai/restaurantTool/searchRestaurants.ts:11-45`, `backend/model/ai/menuTool/searchMenuItem.ts:12-40`, `backend/agent/subagent/restaurantAgent.ts`, `backend/agent/subagent/menuAgent.ts`
- Why fragile: `contains` searches on name/cuisine/city without normalization or tenant scoping can return surprising matches; prompt instructs "never invent" but tool results can be ambiguous.
- Safe modification: Normalize input, cap result counts, add deterministic ordering, and return explicit "ambiguous match" structures.
- Test coverage: No tests for tool query behavior.

## Scaling Limits

**Single-process Node server with in-memory/connection-bound SSE clients:**
- Current capacity: Limited by one Node process's open sockets and a single Redis subscriber connection (`backend/lib/redis.ts:18-24`).
- Limit: Horizontal scaling breaks SSE delivery unless all instances share pub/sub and sticky routing strategy; process restart drops all active streams.
- Scaling path: Move to a dedicated notification gateway or ensure each instance subscribes and clients reconnect with last-event-id; add load balancer SSE tuning.

**Background jobs have no worker orchestration/health checks:**
- Current capacity: Email/notification workers run as separate scripts (`backend/workers/emailWorkers.ts`, `backend/workers/notificationWorkers.ts`) with no supervisor config in repo.
- Limit: Silent worker death means queued jobs pile up; no metrics/alerts.
- Scaling path: Add process manager/container definitions, health endpoints, queue depth metrics, and dead-letter handling.

## Dependencies at Risk

**Prisma generated client is committed and imported from generated paths:**
- Risk: Generated code drift from `backend/prisma/schema.prisma` or generator version can cause runtime/type mismatches; large generated files dominate diffs.
- Impact: Hard-to-review PRs and false confidence that schema changes are applied.
- Migration plan: Keep generation reproducible in CI (`prisma generate`), avoid hand-editing generated output, and consider not committing generated client if build pipeline supports generation.

**Mixed/unused frontend dependencies:**
- Risk: `axios`-style patterns are absent but `cn` package is listed alongside custom `lib/utils.ts`; Next/React versions are very new (`next@16.4.6`, `react@19.3.0`) and may outpace ecosystem tooling.
- Impact: Larger install surface and upgrade churn.
- Migration plan: Audit unused deps, pin/test critical versions, and add CI for lint/type/build.

## Missing Critical Features

**No automated test harness:**
- Problem: No `*.test.*`/`*.spec.*` files found outside `node_modules`; no test script in root `package.json` or `backend/package.json`.
- Blocks: Safe refactors of auth/onboarding/notifications/AI flows; regression detection for the bugs listed above.
- Fix approach: Add minimal test stack (Vitest/Jest for backend units, Playwright for key flows) and prioritize tests for auth, invitation acceptance, role guards, and notification stream.

**No environment/startup validation and no production runbook:**
- Problem: Required env is checked ad hoc (`JWT_SECRET` in handlers, `DB_URL` throws in Prisma module, `FRONTEND_URL` checked in controller). README is the default create-next-app template.
- Blocks: Reliable deployment and onboarding for new developers.
- Fix approach: Add a central env schema (Zod) validated at boot, document required services (MySQL, Redis, mail, Gemini/ADK), and replace README with real setup/run/test instructions.

## Test Coverage Gaps

**Auth and invitation flows:**
- What's not tested: Register/login, inactive-user lockout, `mustChangePassword` path, invitation accept token expiry/reuse, owner onboarding status transitions.
- Files: `backend/controller/authController.tsx`, `backend/model/authModel.ts`, `backend/controller/admin/restaurantController.ts`, `backend/middleware/requireAuth.tsx`
- Risk: Auth regressions or onboarding dead-ends can lock out users/admins unnoticed.
- Priority: High

**Notification pipeline (queue → worker → pub/sub → SSE → UI):**
- What's not tested: Job creation, DB persistence, publish failures, SSE auth/stream framing, client reconnect/error handling, unread-count consistency.
- Files: `backend/queues/producer/notificationProducer.ts`, `backend/workers/notificationWorkers.ts`, `backend/lib/notificationPubSub.ts`, `backend/controller/notification/notificationController.tsx`, `api/notification/api.ts`, `component/NotificationDropdown.tsx`
- Risk: Silent notification loss or duplicated/stale badges.
- Priority: High

**AI assistant end-to-end behavior:**
- What's not tested: Session creation ownership, message streaming, rate-limit/error mapping, tool result shaping, empty-response handling.
- Files: `backend/controller/ai/aiController.ts`, `backend/service/ai/aiService.ts`, `backend/agent/agent.ts`, `backend/agent/subagent/*.ts`, `backend/tools/restaurant/restaurantTool.ts`, `api/ai/api.ts`
- Risk: User-facing assistant failures, hallucinated/empty answers, or leaked cross-user session access.
- Priority: High

**Admin/owner route protection:**
- What's not tested: Backend role middleware, frontend RoleGuard, layout-level protection for admin/restaurant-owner route groups.
- Files: `backend/middleware/requireAuth.tsx`, `backend/middleware/requireRole.tsx`, `component/auth/RoleGuard.tsx`, `app/(admin)/admin/layout.tsx`, `app/(restaurantowner)/restaurant/layout.tsx`
- Risk: Unauthorized page access or inconsistent redirects.
- Priority: Medium

---

*Concerns audit: 2026-12-06*
