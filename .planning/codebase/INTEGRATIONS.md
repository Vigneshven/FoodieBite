---
last_mapped_commit: d610db12502d3906d6db994e90071dd4e687d65e
last_mapped_at: 2026-12-06
---
<!-- refreshed: 2026-12-06 -->
# External Integrations

**Analysis Date:** 2026-12-06

## APIs & External Services

**AI / LLM:**
- Google Gemini via Google Agent Development Kit (`@google/adk` `2.5.0`) — powers the customer-facing restaurant/menu/recommendation assistant.
  - SDK/Client: `LlmAgent`, `Runner`, `DatabaseSessionService`, `FunctionTool` from `@google/adk`; see `backend/agent/agent.ts`, `backend/agent/sessionService.ts`, `backend/service/ai/aiService.ts`, `backend/tools/restaurant/restaurantTool.ts`.
  - Model: `gemini-3.5-flash-lite`, hard-coded in all three agent definitions (`backend/agent/agent.ts`, `backend/agent/subagent/restaurantAgent.ts`, `backend/agent/subagent/menuAgent.ts`, `backend/agent/subagent/recommendationAgent.ts`).
  - Auth: `GEMINI_API_KEY` (declared in `backend/.env.example`, read implicitly by the ADK runtime). `backend/config/gemini.ts` exists but is empty.
  - Agent topology: root coordinator `foodiebite_assistant` delegating to `restaurant_agent`, `menu_agent`, and `food_recommendation_agent`. Tools: `search_restaurants`, `check_restaurant_open`, `search_menu_categories`, `search_menu_items` (all execute against the local Prisma database, not an external search API).
  - Session persistence: `DatabaseSessionService(process.env.DB_URL)` in `backend/agent/sessionService.ts` stores ADK sessions/events in the same MySQL database. Tables `sessions`, `events`, `app_states`, `user_states`, `adk_internal_metadata` are declared as externally managed in `backend/prisma.config.ts` (`experimental.externalTables`).
  - Rate-limit detection is heuristic string matching on provider errors in `backend/controller/utils/rateLimitError.ts` (429 / `resource_exhausted` / quota).
  - Streaming: the API streams progress and final text over SSE (`backend/controller/ai/aiController.ts` → `sendSSE`); the browser parses `event: progress` / `event: complete` / `event: error` frames in `api/ai/api.ts` (`sendAIMessage`).

**Maps / Geodata:**
- OpenStreetMap raster tiles — delivery tracking map.
  - Client: `react-leaflet` `TileLayer` in `component/admin/delivery/tracking/MapView.tsx` with URL `https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png`.
  - Auth: none (public tile server, attribution rendered in-map).
  - Note: OpenStreetMap tile usage policy applies; no API key, no proxy, no caching layer.

**Email Delivery:**
- SMTP (any provider; `backend/.env.example` defaults to Gmail `smtp.gmail.com`).
  - SDK/Client: `nodemailer` `10.6.1`, transport created in `backend/utils/email/email.ts` from `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`.
  - Sender identity: `"FoodieBite" <${SMTP_USER}>`.
  - Consumers: `backend/workers/emailWorkers.ts` (queue worker), invitation email HTML built in `backend/controller/admin/restaurantController.ts` (`sendRestaurantOwnerInvitation`).
  - Connection health: `verifyEmailConnection()` exists in `backend/utils/email/email.ts`.

**Remote Images (Next.js image loader):**
- `media.istockphoto.com`, `images.pexels.com`, `content.jdmagicbox.com`, `images.unsplash.com` — allowed hosts for `next/image` in `next.config.ts`.
- `http://localhost:4000/uploads/**` — self-hosted backend uploads allowed through `dangerouslyAllowLocalIP: true`.

**Not integrated (verified absent):**
- No payment gateway (no Stripe/Razorpay/PayPal SDK, no checkout callback routes). Payment-related UI in `component/customer/payment/` is presentation-only over local data.
- No cloud file storage (no S3/R2/Cloudinary/Firebase/Supabase SDK); uploads are local disk.
- No OAuth/identity provider (no NextAuth, Auth.js, Clerk, Firebase Auth, Google OAuth).
- No push/SMS provider, no analytics, no error-tracking SaaS, no geocoding API.
- No order-delivery tracking provider — tracking is rendered from local state with a static map.

## Data Storage

**Databases:**
- MySQL (single instance, shared by frontend API data and ADK sessions).
  - Connection: `DB_URL`, loaded via `dotenv` in `backend/lib/prisma.ts` and `backend/config/env.ts`.
  - Client: Prisma Client 7 generated to `backend/prisma/generated/prisma`, wrapped with the MariaDB driver adapter — `new PrismaMariaDb(databaseURL)` → `new PrismaClient({ adapter })` (`backend/lib/prisma.ts`).
  - Schema: `backend/prisma/schema.prisma`; datasource `provider = "mysql"`, generator `provider = "prisma-client"`.
  - Domain tables: `customers`, `restaurants`, `menu_items`, `menu_categories`, `restaurant_invitations`, `email_jobs`, `invitation_acceptance_jobs`, `notifications`, `ai_conversations`.
  - Enums: `customers_role` (customer / restaurant_owner / delivery_partner / admin), `customers_status`, `restaurant_status` (active / pending / suspended / rejected), `restaurant_onboarding_status`, `menu_food_type`, `email_job_status`, `invitation_acceptance_job_status`.
  - Migrations: 15 directories under `backend/prisma/migrations/` from `0_init` through `20261203114420_add_menu_categories`.
  - Seed: `backend/prisma/seed.ts` via `prisma.config.ts` (`tsx prisma/seed.ts`).
  - Note: `menu_categories` is newer than the menu-item relations; `menu_items.categoryId` is nullable with `onDelete: SetNull`.

**File Storage:**
- Local filesystem only. `multer` disk storage writes to `backend/public/uploads/restaurants/{logo,image}` (`backend/middleware/restaurantUploads.tsx`) and `backend/public/uploads/menu-items` (`backend/middleware/menuItemUploads.ts`).
  - Constraints: JPEG/PNG only, 5 MB limit; filenames `${fieldname}-${Date.now()}-${random}${ext}`.
  - Served statically at `/uploads` from `backend/public/uploads` (`backend/server.ts`).
  - Gitignored for `.jpg` in `backend/public/uploads/restaurants/{image,logo}/` (`.gitignore`).

**Caching:**
- Redis (via `ioredis` `6.1.0`), configured by `REDIS_HOST` / `REDIS_PORT` in `backend/lib/redis.ts`.
- Three separate connections are created: default `redis` (BullMQ), `redisPublisher`, `redisSubscriber` — all with `maxRetriesPerRequest: null`, `enableReadyCheck: true`, and capped exponential reconnect (max 5 s).
- No HTTP response caching layer; Next.js fetch caching is used selectively (`next: { revalidate: 60 }` in `api/api.ts`).

## Authentication & Identity

**Auth Provider:**
- Custom, self-hosted JWT auth. No third-party identity provider.
  - Hashing: `bcryptjs` with cost 12 (`backend/controller/authController.tsx`).
  - Token: `jsonwebtoken` HS256 JWT `{ id, role }`, `expiresIn: "1hr"`, secret `JWT_SECRET`.
  - Transport: httpOnly cookie named `token`, `secure` in production, `sameSite: "lax"`, `path: "/"`, `maxAge: 1 hour` (`backend/controller/authController.tsx`, cleared in `backend/route/authRoutes.ts`).
  - Verification: `backend/middleware/requireAuth.tsx` accepts `Authorization: Bearer <token>` first, then falls back to the `token` cookie — parsed manually from `req.headers.cookie` because `cookie-parser` is not installed.
  - Authorization: `backend/middleware/requireRole.tsx` plus route-level `requireRole("admin" | "restaurant_owner" | "customer")` guards.
  - Frontend gating: `component/auth/RoleGuard.tsx` reads the `token` cookie server-side with `next/headers`, forwards it as a `Cookie` header to `GET /api/auth/me`, and redirects on missing user or role mismatch.
  - Account-state gates: `mustChangePassword` and `status === "inactive"` are checked on login; inactive users are rejected on every authenticated request (cookie cleared).
  - Invitation tokens: 32-byte random hex, SHA-256 hashed at rest (`restaurant_invitations.tokenHash`), 24-hour expiry (`backend/utils/email/invitationToken.ts`, `backend/controller/admin/restaurantController.ts`).

## Monitoring & Observability

**Error Tracking:**
- None. No Sentry, Datadog, New Relic, OpenTelemetry, or equivalent dependency.

**Logs:**
- `console.log` / `console.error` only.
- Workers emit structured single-line JSON events (`event`, `jobId`, `attempt`, `timeStamp`) in `backend/workers/emailWorkers.ts`; the notification worker logs plain strings (`backend/workers/notificationWorkers.ts`).
- API controllers log raw error objects (`console.log(error)`) — no request IDs, no log levels, no log aggregation config.
- PM2 process management (`backend/ecosystem.config.cjs`) provides restart supervision but no log shipping configuration.

## CI/CD & Deployment

**Hosting:**
- Frontend: not configured in-repo (no `vercel.json`, no Dockerfile, no platform config). `README.md` is the unmodified create-next-app template mentioning Vercel.
- Backend: PM2 on a Node host — `backend/ecosystem.config.cjs` runs `dist/server.js`, `dist/workers/emailWorkers.js`, `dist/workers/notificationWorkers.js` in fork mode with `autorestart: true`.

**CI Pipeline:**
- None. No `.github/workflows`, no GitLab CI, no Jenkinsfile, no pre-commit hooks.

**Cross-origin setup:**
- CORS allows exactly `http://localhost:3000` with credentials (`backend/server.ts`); production frontend origin must be changed in code.
- Frontend calls use `credentials: "include"` in `api/**/api.ts`; the browser `EventSource` is created with `withCredentials: true` in `api/notification/api.ts`.

## Environment Configuration

**Required env vars:**
- Frontend (`D:\Project\FoodieBite\.env`, `.env.example`):
  - `NEXT_PUBLIC_API_URL` — base URL for every backend call, e.g. `http://localhost:4000`.
- Backend (`D:\Project\FoodieBite\backend\.env`, `.env.example`):
  - `PORT` (example `4000`; ignored at runtime — `server.ts` hard-codes 4000)
  - `NODE_ENV`
  - `FRONTENDPORT` (example `3000`; not referenced in source)
  - `FRONTEND_URL` — used to build invitation links (`${FRONTEND_URL}/restaurant/invitation/accept?token=...`)
  - `JWT_SECRET`
  - `DB_URL` — MySQL connection string for Prisma and ADK session storage
  - `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`
  - `REDIS_HOST`, `REDIS_PORT`
  - `GEMINI_API_KEY`

**Secrets location:**
- `.env` at repo root and `backend/.env` (both exist locally, both gitignored). Only `.env.example` files are tracked. No secret manager, vault, or CI secret configuration found.

## Webhooks & Callbacks

**Incoming:**
- None. No webhook receiver routes exist; no signature verification code.

**Outgoing:**
- SSE streams served by the backend (server → browser, not webhooks):
  - `GET /api/notifications/stream` — `text/event-stream` with `retry: 5000`, named events `connected`, `notifications`, `error`, and `: heartbeat` every 25 s (`backend/controller/notification/notificationController.tsx`). Consumed by `connectNotificationStream` in `api/notification/api.ts` using `EventSource`.
  - `POST /api/ai/conversations/:sessionId/messages` — SSE events `progress`, `complete`, `error` (`backend/controller/ai/aiController.ts`); consumed by `sendAIMessage` in `api/ai/api.ts` via `ReadableStream` parsing.
- Email invitations act as outbound links, not callbacks: `FRONTEND_URL/restaurant/invitation/accept?token=<token>` (page at `app/(public)/restaurant/invitation/accept/page.tsx`, accepted via `POST /api/auth/accept-restaurant-invitation`).
- Positive-delivery of notifications is Redis pub/sub on channel `notifications` (`backend/lib/notificationPubSub.ts`), published by `backend/workers/notificationWorkers.ts` and subscribed per SSE connection.

## Integration Gaps Observed

- `api/api.ts` calls `GET/POST /api/restaurants`, `DELETE /api/restaurants/:name`, `GET /api/customers`, `DELETE /api/customers/:email`, and `PUT /api/customers/:email/:status`, but `backend/server.ts` mounts only `/api/auth`, `/api/admin`, `/api/restaurant-owner`, `/api/notifications`, and `/api/ai`. Those public restaurant/customer paths have no mounted router.
- `backend/queues/invitationAcceptanceQueue.ts` and `backend/workers/invitationAcceptanceWorker.ts` are empty files, although the schema (`invitation_acceptance_jobs`) and Prisma config exist for them — invitation acceptance currently runs synchronously in `backend/controller/authController.tsx`.
- `email_jobs` exists in the schema as a MySQL-backed queue table, but actual email delivery uses BullMQ + Redis (`backend/queues/emailQueue.ts`); no code reads or writes `email_jobs`.
- `backend/config/gemini.ts` is empty, so the Gemini key is only consumed implicitly by `@google/adk`; there is no explicit model/provider configuration or key validation.
- No scheduled/cleanup jobs are defined for the BullMQ queues; test helpers `backend/cleanEmailQueue.ts`, `backend/testEmailQueue.ts`, `backend/testNotificationQueue.ts` exist but are not wired into a script.

---

*Integration audit: 2026-12-06*
