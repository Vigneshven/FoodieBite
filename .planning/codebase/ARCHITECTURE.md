---
last_mapped_commit: d610db12502d3906d6db994e90071dd4e687d65e
last_mapped_at: 2026-12-06
---
<!-- refreshed: 2026-12-06 -->
# Architecture

**Analysis Date:** 2026-12-06

## System Overview

FoodieBite is a two-package system: a Next.js 16 App Router frontend at the repository root and a standalone Express 5 + Prisma 7 backend in `backend/`. There is no monorepo tooling, shared package, or root orchestration script; each package has its own `package.json`, lockfile, `tsconfig.json`, and env template.

```text
┌──────────────────────────────────────────────────────────────────────────┐
│                        Browser (localhost:3000)                         │
│  App Router route groups → RoleGuard (server) → domain components       │
│  `app/(admin)` `app/(customer)` `app/(restaurantowner)` ...              │
└───────────────┬──────────────────────────────────┬───────────────────────┘
                │ server components                 │ client fetch / EventSource
                │ cookies() → Cookie header          │ credentials: "include"
                ▼                                   ▼
┌──────────────────────────────────────────────────────────────────────────┐
│                   Frontend API client layer (`api/**`)                   │
│      fetch(`${NEXT_PUBLIC_API_URL}/api/...`) → unwrap `{message,data}`   │
└───────────────────────────────┬──────────────────────────────────────────┘
                                │ HTTP (CORS origin fixed to :3000)
                                ▼
┌──────────────────────────────────────────────────────────────────────────┐
│                     Express API (`backend/server.ts`, :4000)             │
│  route/** (mount + middleware) → controller/** → model/** → Prisma       │
│  middleware/requireAuth → requireRole; multer upload middleware          │
└───────┬─────────────────────────┬──────────────────────────┬─────────────┘
        │                         │                          │
        ▼                         ▼                          ▼
┌──────────────────┐   ┌────────────────────┐   ┌──────────────────────────┐
│ MariaDB / MySQL  │   │ Redis + BullMQ     │   │ Google ADK (Gemini)      │
│ Prisma adapter   │   │ email-queue        │   │ rootAgent + sub-agents   │
│ `backend/lib/`   │   │ notification-queue │   │ + FunctionTools          │
└──────────────────┘   └─────────┬──────────┘   └──────────────────────────┘
                                 │ workers consume jobs
                                 ▼
                    ┌──────────────────────────────┐
                    │ workers/** (separate procs)   │
                    │ email → SMTP (nodemailer)     │
                    │ notification → DB row +       │
                    │ Redis publish "notifications" │
                    └──────────────┬───────────────┘
                                   │ pub/sub
                                   ▼
                    SSE `GET /api/notifications/stream`
                    → EventSource in bell widget
```

## Component Responsibilities

| Component | Responsibility | File |
|-----------|----------------|------|
| Root Next.js shell | HTML shell, Geist font, global CSS, sonner `Toaster` | `app/layout.tsx` |
| Public landing | Marketing page composed from public components | `app/page.tsx` |
| Route-group layouts | Role-specific chrome + server-side `RoleGuard` | `app/(admin)/layout.tsx`, `app/(customer)/layout.tsx`, `app/(restaurantowner)/layout.tsx`, `app/(deliverypartner)/layout.tsx`, `app/(public)/layout.tsx` |
| Protected customer shell | Mounts the AI assistant overlay for customer pages | `app/(customer)/customer/(protected)/layout.tsx` |
| Role guard | Reads `token` cookie server-side, calls `/api/auth/me`, redirects | `component/auth/RoleGuard.tsx` |
| Domain UI | Role/feature components (tables, forms, dialogs, widgets) | `component/admin/**`, `component/customer/**`, `component/restaurant/**`, `component/deliveryPartner/**`, `component/public/**`, `component/NotificationDropdown.tsx` |
| UI primitives | shadcn "base-nova" primitives | `components/ui/**` |
| Frontend API clients | Typed fetch wrappers per domain; `NEXT_PUBLIC_API_URL` | `api/api.ts`, `api/admin/**`, `api/notification/**`, `api/restaurantOwner/**`, `api/ai/**` |
| Client state | Zustand stores for admin customer/restaurant lists + refresh | `store/admin/customerStore.ts`, `store/admin/restaurantStore.ts` |
| Express entry | JSON body parsing, CORS, router mounts, static `/uploads`, hardcoded port | `backend/server.ts` |
| Route layer | HTTP surface and middleware order | `backend/route/authRoutes.ts`, `backend/route/admin/**`, `backend/route/restaurantOwner/**`, `backend/route/notification/**`, `backend/route/ai/**` |
| Auth middleware | JWT verify, user hydration, suspension check, role gate | `backend/middleware/requireAuth.tsx`, `backend/middleware/requireRole.tsx` |
| Controllers | Input validation, orchestration, queue enqueue, response shaping | `backend/controller/**` |
| Models | Prisma reads/writes and `$transaction` units | `backend/model/**` |
| Persistence | MySQL schema, migrations, seed, generated client, MariaDB adapter | `backend/prisma/schema.prisma`, `backend/prisma/migrations/**`, `backend/prisma/seed.ts`, `backend/lib/prisma.ts` |
| Async producers/queues | BullMQ queue definitions and job enqueue helpers | `backend/queues/**` |
| Workers | Email and in-app notification consumers (separate processes) | `backend/workers/emailWorkers.ts`, `backend/workers/notificationWorkers.ts` |
| Redis / pub-sub | Shared client, publisher and subscriber for `notifications` channel | `backend/lib/redis.ts`, `backend/lib/notificationPubSub.ts` |
| AI subsystem | ADK root agent + specialists, runner, session service, function tools | `backend/agent/**`, `backend/tools/**`, `backend/service/ai/**` |
| Upload storage | multer disk storage + static serving of restaurant/menu images | `backend/middleware/restaurantUploads.tsx`, `backend/middleware/menuItemUploads.ts`, `backend/server.ts` |

## Pattern Overview

**Overall:** Layered, role-partitioned MVC over a REST API, with asynchronous side effects moved to BullMQ workers and a separate ADK agent subsystem for the customer assistant.

**Key Characteristics:**
- Two independent Node packages; the frontend never imports backend runtime code, only type shapes (with one exception noted under Anti-Patterns).
- Backend request path is uniform: `server.ts → route → controller → model → Prisma`.
- Frontend is partition by role using App Router route groups; route groups do not appear in URLs.
- Authorization is cookie-based and duplicated on both sides: `RoleGuard` for navigation, `requireAuth`/`requireRole` for the API.
- Mutations with side effects enqueue jobs instead of doing email/notification work inline; the HTTP response does not wait for delivery.
- Server components forward the incoming `token` cookie manually; browser code relies on `credentials: "include"`.
- Long-lived SSE endpoints carry live notifications and AI token/progress streams.

## Layers

**Frontend route layer:**
- Purpose: URL surface, role boundaries, layouts, page composition.
- Location: `app/**`
- Contains: `page.tsx`, `layout.tsx`, route-local components such as `app/(admin)/admin/AdminDashBoard.tsx` and `app/(public)/login/Login.tsx`.
- Depends on: domain components, API clients, `RoleGuard`, `next/headers`.
- Used by: browser navigation.

**Frontend presentation layer:**
- Purpose: rendering and local interaction state.
- Location: `component/**` (domain), `components/ui/**` (primitives).
- Contains: role/feature folders mirroring backend domains; client components marked `"use client"`.
- Depends on: `api/**`, `store/**`, `components/ui/**`, `lib/utils.ts`.
- Used by: pages/layouts.

**Frontend data-access layer:**
- Purpose: one function per backend endpoint.
- Location: `api/**`
- Contains: `BASE_URL = process.env.NEXT_PUBLIC_API_URL`; `fetch` with `credentials: "include"`, optional `Cookie` header for server components; throws on non-OK; returns `result.data`.
- Depends on: backend HTTP contract.
- Used by: server components, client pages, Zustand stores.

**Frontend client-state layer:**
- Purpose: shared admin list/refresh/dialog state.
- Location: `store/admin/customerStore.ts`, `store/admin/restaurantStore.ts`.
- Contains: `create<Store>()` Zustand stores; `refreshData` orchestrates multiple API calls in `Promise.all`.
- Depends on: `api/admin/**`.
- Used by: `app/(admin)/admin/customers/page.tsx`, `app/(admin)/admin/restaurants/page.tsx`.

**Backend HTTP layer:**
- Purpose: mount prefixes and enforce middleware order.
- Location: `backend/route/**`
- Contains: Express `Router` instances; `requireAuth`, `requireRole(...)`, multer middleware, and controllers.
- Depends on: controllers and middleware.
- Used by: `backend/server.ts`.

**Backend middleware layer:**
- Purpose: authentication, authorization, upload parsing.
- Location: `backend/middleware/**`
- Contains: `requireAuth` (Bearer or `token` cookie → JWT verify → `customers` lookup → `req.id`, `req.userRole`, `req.currentUser`), `requireRole`, multer storage with JPEG/PNG and 5 MB limits.
- Depends on: `backend/model/authModel.ts`, `JWT_SECRET`.
- Used by: every protected router.

**Backend controller layer:**
- Purpose: validate input, coordinate model calls and queues, shape responses.
- Location: `backend/controller/**`
- Contains: exported async handlers; a few utility helpers in `backend/controller/utils/**`.
- Depends on: `backend/model/**`, `backend/queues/producer/**`, `backend/utils/**`.
- Used by: routes.

**Backend model layer:**
- Purpose: all database access.
- Location: `backend/model/**`
- Contains: Prisma queries, multi-step `prisma.$transaction` operations for onboarding/invitation/profile writes.
- Depends on: `backend/lib/prisma.ts`.
- Used by: controllers and AI tools.

**Backend persistence layer:**
- Purpose: schema and generated client.
- Location: `backend/prisma/schema.prisma`, `backend/prisma/migrations/**`, `backend/prisma/generated/prisma/**` (ignored, generated).
- Contains: 9 models (`customers`, `restaurants`, `menu_items`, `menu_categories`, `restaurant_invitations`, `email_jobs`, `invitation_acceptance_jobs`, `notifications`, `ai_conversations`) and enums including `customers_role`, `restaurant_onboarding_status`.
- Depends on: `DB_URL` via `@prisma/adapter-mariadb`.
- Used by: models.

**Backend async layer:**
- Purpose: deferred email and notification delivery.
- Location: `backend/queues/**`, `backend/workers/**`, `backend/lib/redis.ts`, `backend/lib/notificationPubSub.ts`.
- Contains: `email-queue` / `send-email`, `notification-queue` / `create-notification`, exponential retries, publisher/subscriber clients.
- Depends on: Redis, SMTP env, Prisma.
- Used by: controllers (producers) and PM2 (`backend/ecosystem.config.cjs`).

**Backend AI layer:**
- Purpose: customer chat orchestration and restaurant/menu retrieval.
- Location: `backend/agent/**`, `backend/tools/**`, `backend/service/ai/**`, `backend/model/ai/**`.
- Contains: ADK `Runner`, `rootAgent` with three specialist `LlmAgent`s, `FunctionTool`s with zod parameter schemas, `DatabaseSessionService` on `DB_URL`.
- Depends on: `@google/adk`, Gemini model access, Prisma.
- Used by: `backend/controller/ai/aiController.ts` only.

## Data Flow

### Primary Browser Request Path

1. A client page calls an API client. Example: `app/(admin)/admin/customers/page.tsx:38` calls `fetchCustomers` from `api/admin/customer/api.ts:11`.
2. The client builds `${BASE_URL}/api/admin/customers?page=...` with `credentials: "include"` (`api/admin/customer/api.ts:20`).
3. Express matches the mount in `backend/server.ts:18` (`/api/admin`), then `backend/route/admin/adminRoutes.ts:25` (`/customers`), then `backend/route/admin/customerRoutes.ts:12`.
4. `requireAuth` verifies the JWT from `Authorization: Bearer` or `token` cookie (`backend/middleware/requireAuth.tsx:38`), loads the user, and sets request context; `requireRole("admin")` gates access (`backend/middleware/requireRole.tsx:3`).
5. `getCustomers` validates query params and calls the model (`backend/controller/admin/customerController.ts:10`).
6. The model runs `prisma.customers.findMany/count` (`backend/model/admin/customerModel.ts`).
7. The controller responds `{ message, data }`; the client throws on non-OK and returns `result.data`.

### Server-Component Auth Path

1. A guarded group layout reads the cookie with `cookies()` and prefetches the user (`app/(admin)/layout.tsx:12`, `app/(customer)/layout.tsx` has no prefetch but wraps the same guard).
2. `getCurrentUser(cookieHeader)` calls `${BASE_URL}/api/auth/me` with a manually forwarded `Cookie` header (`api/api.ts:72`).
3. `RoleGuard` repeats the lookup server-side and redirects to `/login` when absent/invalid or `/` on role mismatch (`component/auth/RoleGuard.tsx:12`).
4. Admin dashboard data uses the same server-side pattern: `cookies()` → `Cookie` header → `/api/admin/dashboard/stats` (`api/admin/dashboard/api.ts:10`) consumed by `app/(admin)/admin/AdminDashBoard.tsx:14`.

### Authentication and Onboarding

1. `POST /api/auth/register` validates role against `customer | restaurant_owner | delivery_partner`, hashes with bcrypt (12 rounds), creates a `customers` row, and enqueues an admin notification for owners (`backend/controller/authController.tsx:14`).
2. `POST /api/auth/login` compares the password, blocks `mustChangePassword` and suspended users, rejects owners still in `pending_invitations`/`invited`, then signs `{ id, role }` for 1 hour into an httpOnly `token` cookie (`backend/controller/authController.tsx:138`).
3. `POST /api/auth/logout` clears the cookie (`backend/route/authRoutes.ts:30`).
4. Owner onboarding state machine on `customers.onboardingStatus`: `not_required → pending_invitation → invited → profile_pending → pending_review → completed | rejected` (enum in `backend/prisma/schema.prisma`).
5. Admin invite creates a hashed invitation (24 h) and enqueues email (`backend/controller/admin/restaurantController.ts:208`); acceptance runs inside a transaction in `backend/model/authModel.ts:73`; profile submission moves the owner to review (`backend/controller/restaurantOwner/restaurantController.ts:16`).
6. Login redirect map lives in `app/(public)/login/Login.tsx`: admin `/admin`, customer `/customer`, owner `/restaurant/profile` when `profile_pending` else `/restaurant`, delivery partner `/deliverypartner`.

### Notification + SSE Path

1. Producer code calls `enqueueNotification` (e.g. `backend/controller/authController.tsx:61`, `backend/controller/restaurantOwner/restaurantController.ts:159`).
2. `backend/queues/producer/notificationProducer.ts:4` adds a `create-notification` job to `notification-queue` (`backend/queues/notificationQueue.ts`).
3. `backend/workers/notificationWorkers.ts:8` consumes the job, inserts into `notifications` (`:13`), then publishes the row as JSON to Redis channel `notifications` (`backend/lib/notificationPubSub.ts:5`).
4. `GET /api/notifications/stream` (`backend/route/notification/notificationRoutes.ts:18`) opens SSE in `backend/controller/notification/notificationController.tsx:13`, subscribes, filters messages by `recipientId === req.id`, emits `event: notifications`, and sends a heartbeat comment every 25 s.
5. History and unread count come from `GET /api/notifications`; read state from `PATCH /api/notifications/:notificationId/read` (`backend/model/notification/notificationModel.ts`).
6. Browser `connectNotificationStream` listens for the named `notifications` event (`api/notification/api.ts:17`); consumers are `component/NotificationDropdown.tsx:50` and `component/admin/AdminHeader.tsx:45`.

### Email / Invitation Job Path

1. Admin invite generates a raw token, stores only its SHA-256 hash (`backend/utils/email/invitationToken.ts`), and enqueues `send-email` (`backend/controller/admin/restaurantController.ts:256`).
2. `backend/workers/emailWorkers.ts:8` consumes `email-queue`, calls nodemailer (`backend/utils/email/email.ts`), and throws on failure to trigger BullMQ retries.
3. Permanent SMTP/auth failures are converted to `UnrecoverableError` by `backend/utils/email/emailErrorHandler.ts`.
4. Queue options use 5 exponential attempts with 5 s base delay (`backend/queues/emailQueue.ts`).

### Customer AI Assistant Path

1. `app/(customer)/customer/(protected)/layout.tsx` mounts `component/customer/ai-assistent/AIAssistent.tsx`.
2. Client calls `api/ai/api.ts`: create/list conversations, load messages, delete, and `sendAIMessage`, which reads the POST response body as a stream and parses `progress` / `complete` / `error` SSE events.
3. Router-level `requireAuth` + `requireRole("customer")` protect all `/api/ai` routes (`backend/route/ai/aiRoutes.ts:14`).
4. `backend/controller/ai/aiController.ts:36` writes SSE with `sendSSE` (`backend/controller/utils/sse.ts`) and maps errors (rate limit, empty response, provider 503) to error events.
5. `backend/service/ai/aiService.ts:20` runs the ADK `Runner` over `rootAgent` (`backend/agent/agent.ts:6`), which delegates to `restaurantAgent`, `menuAgent`, and `recommendationAgent`.
6. Specialist agents call `FunctionTool`s defined in `backend/tools/restaurant/restaurantTool.ts`; each executes a Prisma query in `backend/model/ai/**` or a service in `backend/service/tool/**`.
7. Conversation events/sessions live in ADK-managed tables through `DatabaseSessionService` (`backend/agent/sessionService.ts:3`); Prisma declares those tables external in `backend/prisma.config.ts`. Display metadata/title lives in `ai_conversations` (`backend/model/ai/conversationModel.ts`).

### Upload Path

1. Owner profile/menu routes attach multer middleware (`backend/route/restaurantOwner/restaurantOwnerRoutes.ts:39`).
2. Multer writes JPEG/PNG files under `backend/public/uploads/restaurants/{logo,image}` or `backend/public/uploads/menu-items` (`backend/middleware/restaurantUploads.tsx`, `backend/middleware/menuItemUploads.ts`).
3. Controllers store URL strings beginning `/uploads/...`; `app.use("/uploads", express.static("public/uploads"))` serves them (`backend/server.ts:30`).

**State Management:**
- Server state is fetched on demand; there is no query cache library. Two Zustand stores hold admin list state and orchestrate refresh. Customer/owner screens use local `useState`/`useEffect`.
- Auth state is not stored client-side; it is re-derived from the `token` cookie via `/api/auth/me`.

## Key Abstractions

**RoleGuard:**
- Purpose: server-side route protection by role.
- Examples: `component/auth/RoleGuard.tsx`; used by `app/(admin)/layout.tsx`, `app/(customer)/layout.tsx`, `app/(restaurantowner)/layout.tsx`, `app/(deliverypartner)/layout.tsx`.
- Pattern: async server component → `cookies()` → `/api/auth/me` with forwarded `Cookie` → `redirect()`.

**Frontend API module:**
- Purpose: encapsulate endpoint paths and response unwrapping.
- Examples: `api/admin/customer/api.ts`, `api/admin/restaurant/api.ts`, `api/restaurantOwner/api.ts`, `api/notification/api.ts`, `api/ai/api.ts`.
- Pattern: `BASE_URL` constant, `fetch`, `if (!res.ok) throw new Error(...)`, return `result.data`.

**requireAuth / requireRole:**
- Purpose: API authentication and least-privilege role checks.
- Examples: `backend/middleware/requireAuth.tsx`, `backend/middleware/requireRole.tsx`.
- Pattern: middleware composition per route; request augmentation typed in `backend/type/express.d.ts` (`id`, `userRole`, `currentUser`).

**BullMQ queue + producer:**
- Purpose: decouple slow side effects from HTTP latency.
- Examples: `backend/queues/emailQueue.ts`, `backend/queues/notificationQueue.ts`, `backend/queues/producer/*.ts`.
- Pattern: one queue module, one producer function, one worker file per queue.

**ADK agent + FunctionTool:**
- Purpose: isolate the LLM from database access and enforce parameters.
- Examples: `backend/agent/agent.ts`, `backend/agent/subagent/*.ts`, `backend/tools/restaurant/restaurantTool.ts`, `backend/tools/zodValidationParams/Params.ts`.
- Pattern: coordinator agent instructs delegation; specialists own tools; tools validate with zod and call model-layer queries.

**Prisma singleton:**
- Purpose: single generated client bound to MariaDB.
- Examples: `backend/lib/prisma.ts`.
- Pattern: `dotenv` → validate `DB_URL` → `PrismaMariaDb` adapter → `new PrismaClient({ adapter })`.

## Entry Points

**Frontend root layout:**
- Location: `app/layout.tsx`
- Triggers: every page render.
- Responsibilities: Geist font variable, global CSS, sonner `Toaster`, `<main>` wrapper.

**Public landing page:**
- Location: `app/page.tsx`
- Triggers: `/`.
- Responsibilities: compose `PublicHeader`, `MainSection`, `FoodCategories`.

**Role route groups:**
- Locations: `app/(public)/**`, `app/(admin)/**`, `app/(customer)/**`, `app/(restaurantowner)/**`, `app/(deliverypartner)/**`.
- Triggers: navigation to their resulting URLs.
- Responsibilities: layouts, guards, page composition.

**Backend server:**
- Location: `backend/server.ts`
- Triggers: `npm run server` / `npm run start` in `backend/`, or PM2 `dist/server.js`.
- Responsibilities: Express app, JSON parsing, CORS, router mounts, `/uploads` static serving, `listen(4000)`.

**Workers:**
- Locations: `backend/workers/emailWorkers.ts`, `backend/workers/notificationWorkers.ts`.
- Triggers: PM2 processes `foodiebite-email-worker` and `foodiebite-notification-worker` (`backend/ecosystem.config.cjs`), or direct Node execution of the built files.
- Responsibilities: consume queues, persist notifications, publish events, send email, graceful shutdown.

**Seed script:**
- Location: `backend/prisma/seed.ts`
- Triggers: `npm run prisma:seed`.
- Responsibilities: upsert five demo restaurants; does not create an admin account.

## Architectural Constraints

- **Two packages, no workspace:** root `package.json` (`foodiebite`) and `backend/package.json` (`foodiebite-backend`) install and build independently. There is no single command that starts frontend, API, and workers together.
- **Aliases:** root `tsconfig.json` maps `@/*` to the repo root; `backend/tsconfig.json` maps `@/backend/*` to `backend/`. Frontend files import backend type files through the root `@/*` alias (coupling; see Anti-Patterns).
- **Auth is layout-level, not edge middleware:** there is no `middleware.ts`. Any page outside a guarded route group is publicly reachable; protection depends on every protected group layout wrapping `RoleGuard`.
- **Cookie contract:** JWT `{id, role}` signed with `JWT_SECRET`, 1 h, httpOnly, `sameSite: "lax"`, path `/` (`backend/controller/authController.tsx:205`). API CORS allows only `http://localhost:3000` with credentials (`backend/server.ts:14`). Browser clients must use `credentials: "include"`; server components must forward the `Cookie` header explicitly.
- **No cookie-parser:** `requireAuth` parses the raw `Cookie` header and also checks `req.cookies` (`backend/middleware/requireAuth.tsx:15`).
- **Hardcoded network config:** port `4000` and CORS origin `http://localhost:3000` are literal in `backend/server.ts`; `PORT` and `FRONTENDPORT` in `backend/.env.example` are unused.
- **Long-lived connections:** notification SSE and AI chat streaming require a persistent Node process and Redis; a serverless/edge deployment model would break both.
- **Workers are separate processes:** `backend/ecosystem.config.cjs` runs the API plus two workers from `dist/`; `npm run server` starts only the API. Build (`npm run build`) is required for PM2 targets.
- **Prisma client is generated, not tracked:** output `backend/prisma/generated/prisma` is gitignored; `npx prisma generate` is a setup prerequisite (`backend/prisma.config.ts`, `backend/lib/prisma.ts`).
- **ADK external tables:** `sessions`, `events`, `app_states`, `user_states`, `adk_internal_metadata` are declared external in `backend/prisma.config.ts`; they are not in `schema.prisma`.
- **No commerce domain:** there are no order, payment, delivery, review, cart, favorite, or address tables/routes. Screens in those areas use local/sample data, and dashboard revenue/orders are hardcoded `0` (`backend/model/admin/adminModel.ts:13`).
- **Route grouping quirk:** `/restaurants` and `/menu/[restaurantId]` live under `app/(customer)/`, so the customer `RoleGuard` applies to restaurant browsing; they are not public pages.
- **Time zone:** opening-hours evaluation uses Asia/Kolkata in `backend/service/tool/checkRestaurantOpenService.ts`.
- **Generated DB names:** Prisma models/tables are snake_case, so client accessors are lowercase (`prisma.customers`, `prisma.menu_items`).

## Anti-Patterns

### Cross-package source import (frontend → backend model)

**What happens:** `api/restaurantOwner/api.ts` imports `CreateMenuCategoryData` / `UpdateMenuCategoryData` from `@/backend/model/restaurantOwner/types/types`.
**Why it's wrong:** the root `@/*` alias makes the frontend depend on backend TypeScript source, so a backend refactor can break the Next.js type-check, and it blurs the package boundary the repo otherwise maintains.
**Do this instead:** define/duplicate view types in `api/restaurantOwner/type/types.ts` and import only from `api/**` types, matching `api/admin/**`.

### Parallel, unused persistence design alongside BullMQ

**What happens:** `email_jobs` and `invitation_acceptance_jobs` tables exist with job-style fields, while the active email path uses BullMQ and the invitation-acceptance queue/worker are empty files (`backend/queues/invitationAcceptanceQueue.ts`, `backend/workers/invitationAcceptanceWorker.ts`).
**Why it's wrong:** two competing job models confuse where state and retries live; the DB tables are never written by the active flow, and acceptance is synchronous.
**Do this instead:** treat BullMQ as the job system; either remove the unused tables/placeholders or implement the worker deliberately, and update `backend/ecosystem.config.cjs` if a new process is added.

### Legacy client helpers for unmounted endpoints

**What happens:** `api/api.ts` exports `getRestaurants`, `getRestaurantById`, `addRestaurantInDb`, `deleteRestaurantInDb`, `getCustomers`, `getCustomerEmail`, `deleteCustomerInDb`, `statusUpdate`, which call `/api/restaurants` and `/api/customers` — routes not mounted in `backend/server.ts`.
**Why it's wrong:** new code may call them and receive a 404 at runtime; static analysis cannot tell they are dead.
**Do this instead:** use the mounted clients in `api/admin/**`, `api/restaurantOwner/**`, etc., and delete or clearly deprecate dead helpers before reuse.

### Response-envelope inconsistency

**What happens:** most controllers return `{ message, data }`, either through `successResponse`/`errorResponse` (`backend/utils/api/apiResponse.ts`) or raw `res.status(200).json({ message, data })` (`backend/controller/admin/customerController.ts`); the auth controller returns flat payloads instead (`backend/controller/authController.tsx:213` returns `{ message, role, status, onboardingStatus, mustChangePassword }`).
**Why it's wrong:** clients must know whether to unwrap `result.data` or use the whole body (`api/api.ts` returns `result` for register/login, while admin clients return `result.data`), and new endpoints can accidentally produce a nested `data.data`.
**Do this instead:** use `{ message, data }` for new endpoints via `successResponse`/`errorResponse`, keep auth responses as the documented exception, and never put a `data` field inside the `data` payload.

### Upload URL contract mismatch

**What happens:** create writes `/uploads/restaurants/logo/<file>` and `/uploads/restaurants/image/<file>` (`backend/controller/restaurantOwner/restaurantController.ts:149`), but update writes `/uploads/restaurants/<file>` without the subfolder (`backend/controller/restaurantOwner/restaurantController.ts:369`), while multer stores files under `logo/` or `image/`.
**Why it's wrong:** updated logos/images resolve to 404, and the path shapes differ for the same field.
**Do this instead:** centralize URL construction beside the multer config and always include the field subfolder (`/uploads/restaurants/logo/...`, `/uploads/restaurants/image/...`); keep `next.config.ts` `images.remotePatterns` for `localhost:4000/uploads/**` aligned.

### SSE error frame typo

**What happens:** the stream error branch writes ``event: error\data: {...}`` (`backend/controller/notification/notificationController.tsx:52`), not `event: error\ndata:`.
**Why it's wrong:** EventSource receives a single malformed field line and drops the error notification.
**Do this instead:** follow the working framing in the same file (`event: <name>\ndata: <json>\n\n`) or reuse `sendSSE` (`backend/controller/utils/sse.ts`), and terminate every frame with a blank line.

### BullMQ `removeOnComplete.age` unit mismatch

**What happens:** `email-queue` uses `age: 24 * 60 * 60 * 1000` (`backend/queues/emailQueue.ts:17`), while `notification-queue` uses `age: 24 * 60 * 60` (`backend/queues/notificationQueue.ts:16`); BullMQ expects seconds.
**Why it's wrong:** completed email jobs are retained ~1000 days instead of 24 hours, inflating Redis memory.
**Do this instead:** use seconds in every queue (`24 * 60 * 60`) or a named `SECONDS_PER_DAY` constant.

### Client-only library inside a server component

**What happens:** `app/(admin)/admin/AdminDashBoard.tsx` is an async server component (no `"use client"`) but imports and calls `toast` from `sonner` in its catch path.
**Why it's wrong:** sonner's `toast` is a browser-side API; rendering it on the server is not valid and the error path may throw instead of surfacing the failure.
**Do this instead:** keep data fetching in the server component and move toast/error UI into a client child, or fetch in a client component and use `toast` there.

## Error Handling

**Strategy:** controller-level try/catch with generic client messages and server-side `console.log`; queue retries for transient async failures; typed error classification for AI.

**Patterns:**
- Controllers wrap handlers in `try/catch` and respond with `errorResponse` or raw JSON; unexpected errors become HTTP 500 with a user-safe message (`backend/controller/**`).
- `requireAuth` returns 401 for missing/invalid/expired tokens and 403 for suspended non-admin users; `requireRole` returns 403 (`backend/middleware/requireAuth.tsx`, `backend/middleware/requireRole.tsx`).
- Workers throw to let BullMQ retry; `handleEmailError` throws `UnrecoverableError` for permanent SMTP failures (`backend/utils/email/emailErrorHandler.ts`).
- Frontend clients throw `Error` on non-OK responses; the AI client throws `AIRequestError` with status/code (`utils/AIRequestError.ts`).
- AI controller maps rate-limit, empty-response, and provider-503 failures to SSE `error` events with codes 429/502/503 (`backend/controller/ai/aiController.ts:96`).

## Cross-Cutting Concerns

**Logging:** `console.log` / `console.error` throughout; email worker emits structured JSON events (`email_job_started`, `email_job_completed`, `email_job_failed`, `email_worker_error`) in `backend/workers/emailWorkers.ts`. No logging library or request-id propagation.

**Validation:** inline type/empty checks in controllers; zod is used for AI function-tool parameters (`backend/tools/zodValidationParams/Params.ts`) and frontend forms (react-hook-form + zod). Parsing multipart `openingHours` JSON is manual in the owner controller.

**Authentication:** cookie-based JWT for the API; server-side `RoleGuard` for pages; no refresh-token rotation, no Next middleware, no CSRF token (relies on `sameSite: "lax"`).

**Project skill guidance:** `.opencode/skills/analysis/references/codebase-guide.md` is the consolidated repository map; `.opencode/skills/backend/SKILL.md` defines the backend trace/queue/SSE contracts; `.opencode/skills/frontend/SKILL.md` defines route-group, API-client, and notification-stream conventions. Follow them when extending this architecture.

---

*Architecture analysis: 2026-12-06*
