---
last_mapped_commit: d610db12502d3906d6db994e90071dd4e687d65e
last_mapped_at: 2026-12-06
---
# Codebase Structure

**Analysis Date:** 2026-12-06

## Directory Layout

```text
FoodieBite/                        # repo root = Next.js 16 App Router package
├── app/                           # routes, layouts, route groups
│   ├── (public)/                  # /login, /register, /restaurant/invitation/accept
│   ├── (admin)/                   # /admin/**
│   ├── (customer)/                # /customer/** plus /restaurants/** and /menu/**
│   ├── (restaurantowner)/         # /restaurant/**
│   ├── (deliverypartner)/         # /deliverypartner/**
│   ├── layout.tsx                 # root shell (font, Toaster, <main>)
│   ├── page.tsx                   # public landing page
│   └── globals.css                # Tailwind 4 theme tokens + Leaflet/shadcn imports
├── component/                     # domain UI by role/feature (singular "component")
│   ├── admin/  auth/  customer/  deliveryPartner/  public/  restaurant/
│   └── NotificationDropdown.tsx
├── components/ui/                 # shadcn "base-nova" primitives
├── api/                           # frontend fetch clients (not Next route handlers)
│   ├── api.ts                     # auth + legacy helpers
│   ├── admin/{customer,dashboard,restaurant}/
│   ├── ai/  notification/  restaurantOwner/
├── store/admin/                   # Zustand stores (customer, restaurant)
├── lib/utils.ts                   # `cn` re-export only
├── utils/AIRequestError.ts        # client error type for AI streams
├── public/                        # static Next assets (svg placeholders)
├── backend/                       # standalone Express 5 + Prisma 7 package
│   ├── server.ts                  # Express entry point (:4000)
│   ├── config/env.ts              # dotenv loader
│   ├── route/                     # authRoutes, admin/**, restaurantOwner/**, notification/**, ai/**
│   ├── controller/                # request handlers by area + utils/
│   ├── model/                     # Prisma data access by area
│   ├── middleware/                # requireAuth, requireRole, multer uploads
│   ├── service/                   # AI service + restaurant-open tool service + utils
│   ├── agent/                     # ADK root agent, subagents, session service
│   ├── tools/                     # ADK FunctionTools + zod param schemas
│   ├── queues/                    # BullMQ queues, producers, job types
│   ├── workers/                   # email + notification worker processes
│   ├── lib/                       # prisma, redis, notification pub/sub
│   ├── utils/                     # response helpers, email, invitation token, AI utils
│   ├── type/express.d.ts          # Request augmentation (id/userRole/currentUser)
│   ├── asset/                     # sample/seed image assets
│   ├── public/uploads/            # runtime uploads: restaurants/{logo,image}, menu-items
│   ├── prisma/                    # schema.prisma, migrations/**, seed.ts, generated/ (ignored)
│   ├── prisma.config.ts           # Prisma 7 config + ADK external tables
│   ├── ecosystem.config.cjs       # PM2: api + email worker + notification worker
│   └── package.json               # backend scripts (server/build/prisma:*)
├── next.config.ts                 # image allowlist + Turbopack CSS rule
├── eslint.config.mjs
├── components.json                # shadcn config
├── tsconfig.json                  # `@/*` → repo root
├── package.json                   # frontend scripts (dev/build/start/lint)
└── .planning/codebase/            # this analysis output
```

Ignored/generated: `node_modules/`, `.next/`, `backend/dist/`, `backend/prisma/generated/`, `backend/node_modules/`, `backend/public/uploads/` runtime files, `.env*` except examples.

## Directory Purposes

**`app/`:**
- Purpose: URL surface and role boundaries.
- Contains: `page.tsx`, `layout.tsx`, route-local components, and five route groups.
- Key files: `app/layout.tsx`, `app/(admin)/layout.tsx`, `app/(customer)/layout.tsx`, `app/(restaurantowner)/layout.tsx`, `app/(deliverypartner)/layout.tsx`, `app/(public)/layout.tsx`.

**`component/`:**
- Purpose: domain/role UI — tables, forms, dialogs, dashboards, headers, sidebars.
- Contains: feature subfolders mirroring product areas.
- Key files: `component/auth/RoleGuard.tsx`, `component/NotificationDropdown.tsx`, `component/admin/AdminHeader.tsx`, `component/customer/ai-assistent/AIAssistent.tsx`.

**`components/ui/`:**
- Purpose: shadcn primitives (button, card, dialog, dropdown, table, select, sheet, etc.).
- Contains: lowercase kebab-case primitive files.
- Key files: `components/ui/button.tsx`, `components/ui/table.tsx`, `components/ui/dialog.tsx`.

**`api/`:**
- Purpose: typed HTTP clients; the only frontend layer that knows backend paths.
- Contains: one `api.ts` per domain plus `type/`/`types/` modules.
- Key files: `api/api.ts`, `api/admin/customer/api.ts`, `api/admin/restaurant/api.ts`, `api/notification/api.ts`, `api/ai/api.ts`, `api/restaurantOwner/api.ts`.

**`store/admin/`:**
- Purpose: shared admin list/refresh/dialog state.
- Contains: Zustand stores only.
- Key files: `store/admin/customerStore.ts`, `store/admin/restaurantStore.ts`.

**`backend/route/`:**
- Purpose: Express routers and middleware order.
- Contains: `authRoutes.ts` at root, nested `admin/`, `restaurantOwner/`, `notification/`, `ai/`.
- Key files: `backend/route/authRoutes.ts`, `backend/route/admin/adminRoutes.ts`, `backend/route/restaurantOwner/restaurantOwnerRoutes.ts`.

**`backend/controller/`:**
- Purpose: validation + orchestration + response shaping.
- Contains: handlers grouped by the same areas, plus `controller/utils/` (`sse.ts`, `rateLimitError.ts`) and `controller/types/`.
- Key files: `backend/controller/authController.tsx`, `backend/controller/admin/restaurantController.ts`, `backend/controller/notification/notificationController.tsx`, `backend/controller/ai/aiController.ts`.

**`backend/model/`:**
- Purpose: the only layer that calls Prisma (except `backend/agent/sessionService.ts`).
- Contains: query functions and transactions, grouped by area; AI search helpers under `model/ai/**`.
- Key files: `backend/model/authModel.ts`, `backend/model/admin/restaurantModel.ts`, `backend/model/notification/notificationModel.ts`, `backend/model/ai/conversationModel.ts`.

**`backend/middleware/`:**
- Purpose: cross-cutting request handling.
- Contains: `requireAuth.tsx`, `requireRole.tsx`, `restaurantUploads.tsx`, `menuItemUploads.ts`.
- Key files: `backend/middleware/requireAuth.tsx`.

**`backend/service/`:**
- Purpose: non-trivial business logic that is not a direct Prisma query.
- Contains: `ai/aiService.ts`, `tool/checkRestaurantOpenService.ts`, `utils/ai/aiProgress.ts`, `utils/restaurantOpen.ts`, `types/`.
- Key files: `backend/service/ai/aiService.ts`.

**`backend/agent/` and `backend/tools/`:**
- Purpose: Google ADK agent graph and callable tools.
- Contains: `agent.ts` (root coordinator), `subagent/*.ts`, `sessionService.ts`, `tools/restaurant/restaurantTool.ts`, `tools/zodValidationParams/Params.ts`.
- Key files: `backend/agent/agent.ts`, `backend/agent/sessionService.ts`.

**`backend/queues/` and `backend/workers/`:**
- Purpose: asynchronous side effects.
- Contains: queue definitions, producers, job payload types, worker entry points.
- Key files: `backend/queues/emailQueue.ts`, `backend/queues/notificationQueue.ts`, `backend/workers/emailWorkers.ts`, `backend/workers/notificationWorkers.ts`.

**`backend/lib/`:**
- Purpose: shared infrastructure singletons.
- Contains: `prisma.ts`, `redis.ts`, `notificationPubSub.ts`.

**`backend/utils/`:**
- Purpose: helpers used across controllers/workers.
- Contains: `api/apiResponse.ts`, `email/{email,emailErrorHandler,invitationToken}.ts`, `ai/generateConversationTitle.ts`, `types/type.ts`.

**`backend/prisma/`:**
- Purpose: schema, migrations, seed, generated client.
- Contains: `schema.prisma`, `migrations/**` (14 migrations), `seed.ts`, `generated/` (ignored).
- Key files: `backend/prisma/schema.prisma`, `backend/prisma/seed.ts`.

## Route Groups and Guards

| Route group | Resulting URLs | Guard |
|-------------|----------------|-------|
| `app/(public)/` | `/login`, `/register`, `/restaurant/invitation/accept` | None |
| `app/(admin)/` | `/admin`, `/admin/customers`, `/admin/restaurants`, `/admin/orders`, `/admin/delivery`, `/admin/delivery/[id]`, `/admin/delivery/[id]/edit`, `/admin/delivery/[id]/track`, `/admin/queries`, `/admin/queries/[id]` | `RoleGuard allowedRole="admin"` in `app/(admin)/layout.tsx` |
| `app/(customer)/` | `/customer`, `/customer/addresses`, `/customer/addresses/add`, `/customer/addresses/[id]/edit`, `/customer/cart`, `/customer/favorites`, `/customer/orders`, `/customer/payments`, `/customer/payments/methods/add`, `/customer/payments/[transactionId]`, `/customer/settings`, plus `/restaurants`, `/restaurants/[id]`, `/menu/[restaurantId]` | `RoleGuard allowedRole="customer"` in `app/(customer)/layout.tsx`; nested `(protected)` layout adds `AIAssistant` |
| `app/(restaurantowner)/` | `/restaurant`, `/restaurant/profile`, `/restaurant/profile/edit`, `/restaurant/menu`, `/restaurant/menu/categories`, `/restaurant/orders`, `/restaurant/orders/[orderId]`, `/restaurant/availability`, `/restaurant/reviews` | `RoleGuard allowedRole="restaurant_owner"` in `app/(restaurantowner)/layout.tsx` |
| `app/(deliverypartner)/` | `/deliverypartner`, `/deliverypartner/dashboard`, `/deliverypartner/orders`, `/deliverypartner/earnings`, `/deliverypartner/history` | `RoleGuard allowedRole="delivery_partner"` in `app/(deliverypartner)/layout.tsx` |

There is no `middleware.ts`; the guard is the group layout. Route-group folder names never appear in URLs.

## Backend HTTP Surface

All routes are mounted in `backend/server.ts:16-27`. Every route except register/login/invitation acceptance/logout requires `requireAuth`.

| Prefix | Router file | Role gate |
|--------|-------------|-----------|
| `/api/auth` | `backend/route/authRoutes.ts` | Public routes + `requireAuth` on `/me` |
| `/api/admin` | `backend/route/admin/adminRoutes.ts` | `requireAuth` + `requireRole("admin")` per route |
| `/api/restaurant-owner` | `backend/route/restaurantOwner/restaurantOwnerRoutes.ts` | `requireAuth` + `requireRole("restaurant_owner")` per route |
| `/api/notifications` | `backend/route/notification/notificationRoutes.ts` | `requireAuth` |
| `/api/ai` | `backend/route/ai/aiRoutes.ts` | Router-level `requireAuth` + `requireRole("customer")` |
| `/uploads` | `backend/server.ts:30` | Static `backend/public/uploads` |

## Key File Locations

**Entry Points:**
- `app/layout.tsx`: root HTML shell, font, sonner `Toaster`.
- `app/page.tsx`: public landing composed from `component/public/**`.
- `backend/server.ts`: Express app, CORS, router mounts, static uploads, `listen(4000)`.
- `backend/workers/emailWorkers.ts`, `backend/workers/notificationWorkers.ts`: worker process entry points.
- `backend/prisma/seed.ts`: demo restaurant seed.

**Configuration:**
- `next.config.ts`: remote image hosts + Turbopack CSS loader; `cacheComponents: false`.
- `tsconfig.json`: `@/* → ./*`; `backend/tsconfig.json`: `@/backend/* → ./*`, `outDir: dist`, CommonJS.
- `backend/prisma.config.ts`: schema/migrations/seed paths, `DB_URL`, ADK external tables.
- `backend/ecosystem.config.cjs`: PM2 apps `foodiebite-api`, `foodiebite-email-worker`, `foodiebite-notification-worker`.
- `.env.example` (root): `NEXT_PUBLIC_API_URL`.
- `backend/.env.example`: `PORT`, `NODE_ENV`, `FRONTENDPORT`, `FRONTEND_URL`, `JWT_SECRET`, `DB_URL`, `SMTP_*`, `REDIS_HOST`, `REDIS_PORT`, `GEMINI_API_KEY`.
- `components.json`: shadcn style/aliases; `eslint.config.mjs`: ESLint 9 flat config.

**Core Logic:**
- Auth: `backend/controller/authController.tsx`, `backend/middleware/requireAuth.tsx`, `component/auth/RoleGuard.tsx`.
- Onboarding: `backend/model/authModel.ts`, `backend/controller/admin/restaurantController.ts`, `backend/model/admin/restaurantModel.ts`.
- Owner profile/menu: `backend/controller/restaurantOwner/restaurantController.ts`, `backend/controller/restaurantOwner/menuController.ts`, `backend/controller/restaurantOwner/menuCategoryController.ts`.
- Notifications: `backend/workers/notificationWorkers.ts`, `backend/lib/notificationPubSub.ts`, `backend/controller/notification/notificationController.tsx`, `component/NotificationDropdown.tsx`.
- AI: `backend/service/ai/aiService.ts`, `backend/agent/agent.ts`, `backend/tools/restaurant/restaurantTool.ts`, `api/ai/api.ts`, `component/customer/ai-assistent/AIAssistent.tsx`.

**Testing:**
- No test runner, no test config, no `*.test.*` / `*.spec.*` files in either package.
- Ad-hoc manual scripts live at `backend/testEmailQueue.ts`, `backend/testNotificationQueue.ts`, `backend/cleanEmailQueue.ts`.

**Planning/docs:**
- `.planning/codebase/**`: architecture/structure/stack/convention maps.
- `.opencode/skills/{analysis,backend,frontend,fullstack-workflows,ai-assistant,docs-maintenance}`: project skill instructions and references.

## Naming Conventions

**Files:**
- Next reserved files are lowercase: `page.tsx`, `layout.tsx`, `globals.css`.
- Co-located page components are PascalCase: `app/(admin)/admin/AdminDashBoard.tsx`, `app/(public)/login/Login.tsx`, `app/(public)/register/Register.tsx`.
- Domain components are PascalCase and grouped by role/feature: `component/admin/customers/CustomerTable.tsx`, `component/restaurant/menu/items/MenuItemForm.tsx`.
- API clients are always `api.ts` inside a domain folder; types use `type/` or `types/` with `types.ts` / `types-api.ts` / `type.ts`.
- Backend route files: `<area>Routes.ts` (`authRoutes.ts`, `adminRoutes.ts`, `notificationRoutes.ts`).
- Backend controllers: `<area>Controller.ts` (`customerController.ts`, `aiController.ts`); legacy non-JSX files use `.tsx` (`authController.tsx`, `notificationController.tsx`, `requireAuth.tsx`, `requireRole.tsx`, `restaurantUploads.tsx`).
- Backend models: `<area>Model.ts` (`authModel.ts`, `restaurantModel.ts`, `notificationModel.ts`).
- Queues/workers: `<purpose>Queue.ts` / `<purpose>Workers.ts` (plural worker file names).
- Prisma models/tables/enums are snake_case plural (`customers`, `menu_items`, `restaurant_onboarding_status`); fields are camelCase (`onboardingStatus`, `createdAt`).

**Directories:**
- Route groups use lowercase parenthesized names that describe the role: `(admin)`, `(customer)`, `(restaurantowner)`, `(deliverypartner)`, `(public)`.
- Dynamic segments use brackets: `[id]`, `[restaurantId]`, `[notificationId]`, `[orderId]`, `[transactionId]`, `[sessionId]`.
- Domain component folders are lowercase or lowerCamel: `admin`, `customer`, `deliveryPartner`, `restaurant`, `ai-assistent`.
- Backend area folders mirror domains: `admin/`, `restaurantOwner/`, `notification/`, `ai/`, `menuTool/`, `restaurantTool/`.

**Identifiers:**
- Functions/variables are camelCase; model functions use verb prefixes (`findCustomerByEmail`, `getAllRestaurants`, `createRestaurantForOwner`, `updateMenuItem`, `deleteConversationModel`).
- Controllers are exported as `getX`, `createX`, `updateX`, `deleteX`, `changeX`, `sendX`; AI handlers carry a `Controller` suffix (`sendMessageController`).
- Zustand stores export `use<Domain>Store` (`useCustomerStore`, `useRestaurantStore`) from `store/admin/`.
- React components are PascalCase; hooks are `useX`.

## Where to Add New Code

**New role-gated page:**
- Page: `app/(<role-group>)/<url-segment>/page.tsx` (keep the data/state logic in a co-located PascalCase client component if the page needs interactivity).
- UI: `component/<role-or-feature>/<Feature>.tsx`; primitives from `components/ui/**`.
- Guard: rely on the existing group layout; do not add a second `RoleGuard` inside pages.
- URL: verify the route group chosen actually produces the intended URL (route groups are invisible).

**New API client function:**
- Location: `api/<domain>/api.ts` (mirror the backend area: `admin`, `restaurantOwner`, `notification`, `ai`).
- Pattern: `const BASE_URL = process.env.NEXT_PUBLIC_API_URL;` → `fetch(\`${BASE_URL}/api/...\`)` → `credentials: "include"` (browser) or explicit `Cookie` header (server component) → throw on `!res.ok` → return `result.data`.
- Types: `api/<domain>/type/types.ts`; never import backend model types from `@/backend/**`.

**New backend endpoint:**
- Router: add to the matching file under `backend/route/<area>/` and ensure it has `requireAuth` + `requireRole(...)` in that order.
- Mount: only if creating a new prefix, update `backend/server.ts` (and CORS/static setup stays as-is).
- Controller: `backend/controller/<area>/<feature>Controller.ts` — validate params/body, call model(s), enqueue side effects, return `successResponse`/`errorResponse`.
- Model: `backend/model/<area>/<feature>Model.ts` — Prisma only; use `prisma.$transaction` for multi-write invariants.
- Schema: add models/fields in `backend/prisma/schema.prisma` + a migration under `backend/prisma/migrations/`; then `npm run prisma:generate`.
- Uploads: if accepting files, add/extend a multer middleware in `backend/middleware/` and keep URL construction consistent with the storage subfolder.

**New database table or enum:**
- Edit `backend/prisma/schema.prisma`, create a migration (`npm run prisma:migrate` in `backend/`), regenerate the client. Remember `backend/prisma/generated/` is not committed.
- Do not add order/payment/delivery tables unless the feature is deliberately built end-to-end; those domains do not exist today.

**New async job:**
- Queue: `backend/queues/<name>Queue.ts` with BullMQ `defaultJobOptions` in seconds.
- Producer: `backend/queues/producer/<name>Producer.ts` exporting `enqueue<Name>`.
- Worker: `backend/workers/<name>Workers.ts` with graceful `SIGINT`/`SIGTERM` shutdown.
- Process: add a PM2 app to `backend/ecosystem.config.cjs` targeting `dist/workers/<name>Workers.js`; workers are not started by `npm run server`.
- Empty placeholders `backend/queues/invitationAcceptanceQueue.ts` and `backend/workers/invitationAcceptanceWorker.ts` are not wired — implement fully or leave untouched.

**New AI capability:**
- Tool: `backend/tools/<domain>/<name>Tool.ts` using ADK `FunctionTool` + zod schema in `backend/tools/zodValidationParams/Params.ts`.
- Query/service: `backend/model/ai/**` for Prisma reads, `backend/service/tool/**` for derived logic (e.g. opening status).
- Agent wiring: attach the tool to the relevant specialist in `backend/agent/subagent/*.ts`; keep delegation rules in `backend/agent/agent.ts`.
- Location-aware behavior: opening-hours logic uses Asia/Kolkata in `backend/service/tool/checkRestaurantOpenService.ts`.

**New shared admin state:**
- Only add a Zustand store under `store/admin/` when multiple components need the same list/refresh state; otherwise keep `useState` in the page (`app/(admin)/admin/customers/page.tsx` pattern).
- Keep tables presentational; filters/pagination live in the page component.

**Do not place:**
- Backend route handlers in `api/` — `api/**` is a client layer, not Next Route Handlers.
- New shadcn primitives in `component/` — add them under `components/ui/`.
- Page-local business logic in `component/**` if a server component can fetch it; follow the existing split.

## Special Directories

**`.next/`:**
- Purpose: Next.js build/dev output.
- Generated: Yes.
- Committed: No.

**`backend/dist/`:**
- Purpose: compiled backend output used by PM2 (`dist/server.js`, `dist/workers/*`).
- Generated: Yes (`npm --prefix backend run build`).
- Committed: No.

**`backend/prisma/generated/`:**
- Purpose: Prisma 7 generated client imported by `backend/lib/prisma.ts`.
- Generated: Yes (`npx prisma generate`).
- Committed: No.

**`backend/public/uploads/`:**
- Purpose: runtime multer uploads (`restaurants/logo`, `restaurants/image`, `menu-items`) served at `/uploads`.
- Generated: Yes (runtime).
- Committed: No (directories may exist locally).

**`backend/asset/`:**
- Purpose: tracked sample/seed imagery referenced by seed/demo data.
- Generated: No.
- Committed: Yes.

**`public/`:**
- Purpose: Next.js static assets (currently default svg placeholders).
- Generated: No.
- Committed: Yes.

**`.planning/codebase/`:**
- Purpose: analysis documents consumed by GSD planning/execution commands.
- Generated: Yes (by `/gsd-map-codebase`).
- Committed: No (untracked at analysis time; the orchestrator decides whether to add it).

**`.opencode/skills/`:**
- Purpose: project skill definitions (`analysis`, `backend`, `frontend`, `fullstack-workflows`, `ai-assistant`, `docs-maintenance`, `subagent-orchestration`).
- Generated: No.
- Committed: No (ignored in this repo).

---

*Structure analysis: 2026-12-06*
