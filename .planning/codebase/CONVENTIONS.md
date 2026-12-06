---
last_mapped_commit: d610db12502d3906d6db994e90071dd4e687d65e
last_mapped_at: 2026-12-06
---
# Coding Conventions

**Analysis Date:** 2026-12-06

## Naming Patterns

**Files:**
- Frontend route files follow Next.js App Router conventions: `app/layout.tsx`, `app/page.tsx`, route-group layouts like `app/(admin)/layout.tsx`, and segment pages such as `app/(customer)/customer/page.tsx` (route groups under `app/` include `(admin)`, `(customer)`, `(deliverypartner)`, `(public)`, `(restaurantowner)`).
- Frontend feature components use PascalCase filenames: `component/customer/CustomerHeader.tsx`, `component/customer/CustomerSidebar.tsx`, `component/NotificationDropdown.tsx`, `component/customer/ai-assistent/AIAssistent.tsx`.
- Frontend API modules are grouped by domain and usually named `api.ts` with colocated types under `types/`: `api/api.ts`, `api/ai/api.ts`, `api/notification/api.ts`, `api/restaurantOwner/api.ts`, `api/admin/dashboard/api.ts`, `api/ai/types/type.ts`.
- Backend files are mostly camelCase with role suffixes: `backend/controller/authController.tsx`, `backend/model/authModel.ts`, `backend/route/authRoutes.ts`, `backend/queues/notificationQueue.ts`, `backend/workers/notificationWorkers.ts`, `backend/service/ai/aiService.ts`.
- Backend domain folders are singular/plural by area, not fully uniform (`route/`, `controller/`, `model/`, `service/`, `queues/`, `workers/`), and some names contain typos/legacy spelling that should be preserved when touching existing code (e.g., `component/customer/ai-assistent/AIAssistent.tsx`, `createConversationContoller` in `backend/controller/ai/aiController.ts`).

**Functions:**
- Use camelCase verbs that describe the action: `registerCustomer`, `getConversationMessages`, `deleteMyMenuCategory` in frontend API modules (`api/api.ts`, `api/ai/api.ts`, `api/restaurantOwner/api.ts`).
- Backend controller functions use `*Controller` suffix: `createConversationContoller`, `sendMessageController`, `getConversationController` (`backend/controller/ai/aiController.ts`).
- Backend model/data-access functions use descriptive verbs, often with `Model` suffix for AI conversation persistence: `createConversationModel`, `getConversationsModel`, `updateConversationTitleModel` (`backend/service/ai/aiService.ts` imports from `backend/model/ai/conversationModel.ts`).
- Queue producers use `enqueue*` naming: `enqueueNotification` (`backend/queues/producer/notificationProducer.ts`), `enqueueEmail` (`backend/testEmailQueue.ts`).

**Variables:**
- Use camelCase for locals/state: `cookieHeader`, `result`, `eventSource`, `reportProgress` (`api/api.ts`, `api/notification/api.ts`, `backend/service/ai/aiService.ts`).
- Constants are `UPPER_SNAKE_CASE` only for true constants like `BASE_URL`, `APP_NAME`, `PORT` (`api/api.ts`, `backend/service/ai/aiService.ts`, `backend/server.ts`).
- Booleans/read flags are descriptive: `clientDisconnected`, `mustChangePassword`, `isAvailable` (`backend/controller/ai/aiController.ts`, `backend/controller/authController.tsx`, `backend/model/restaurantOwner/types/types.ts`).

**Types:**
- Use PascalCase for type aliases and response shapes: `RegisterCustomer`, `LoginResponse`, `CurrentUser`, `DashBoardStats` (`api/api.ts`, `api/admin/type/admin/types-api` import in `api/admin/dashboard/api.ts`).
- Backend shared API response types are generic aliases: `SuccessResponseData<T>`, `ErrorResponseData` (`backend/utils/api/apiResponse.ts`).
- Union/string literal types are used for roles/statuses/enums-in-code: `"customer" | "restaurant_owner" | "delivery_partner" | "admin"`, `"active" | "inactive"` (`api/api.ts`, `backend/controller/authController.tsx`).

## Code Style

**Formatting:**
- No Prettier config file detected at repo root (`.prettierrc*` absent; root contains `eslint.config.mjs` only). Formatting is not enforced by a dedicated formatter script.
- Observed style: double quotes, semicolons, trailing commas in multiline objects/params, 2-space indentation (`api/api.ts`, `backend/controller/ai/aiController.ts`, `components/ui/button.tsx`).
- Frontend mixes server and client module styles naturally by Next.js role; server components/layouts are async where needed (`app/(admin)/layout.tsx`).

**Linting:**
- Frontend linting uses ESLint flat config with Next.js presets: `eslint.config.mjs` extends `eslint-config-next/core-web-vitals` and `eslint-config-next/typescript`.
- Lint command is `npm run lint` (`package.json` script `eslint`).
- No backend ESLint/Prettier config was detected in `backend/` (no `backend/.eslintrc*`, `backend/.prettierrc*`); backend relies on TypeScript compiler settings (`backend/tsconfig.json`, `strict: true`).
- `AGENTS.md` constraint: this workspace uses a Next.js version with breaking changes; before frontend work, read the relevant guide in `node_modules/next/dist/docs/` and heed deprecation notices (`AGENTS.md`).

## Import Organization

**Order:**
1. External/framework packages first (`next/headers`, `express`, `zustand`, `jsonwebtoken`, `bullmq`).
2. Internal absolute imports using aliases (`@/api/...`, `@/backend/...`, `@/components/...`, `@/lib/utils`).
3. Relative imports for nearby module/types when already used (`../utils/api/apiResponse`, `./types/type`).

**Path Aliases:**
- Frontend/root alias: `@/*` maps to repo root (`tsconfig.json`).
- Backend alias: `@/backend/*` maps to `backend/*` (`backend/tsconfig.json`).
- shadcn/ui alias map is configured in `components.json` (`components`, `utils`, `ui`, `lib`, `hooks` all under `@/`).

## Error Handling

**Patterns:**
- Frontend API clients generally `fetch` then throw `Error` on non-OK responses; some return parsed JSON, some return `null` for 404 (`api/api.ts`, `api/admin/dashboard/api.ts`, `api/restaurantOwner/api.ts`).
- Frontend API error handling is inconsistent by module: `api/api.ts` sometimes throws generic messages (`"Fail to Register Customer"`), sometimes uses server `message`; `api/ai/api.ts` uses a custom `AIRequestError` and SSE error events (`api/ai/api.ts`, `utils/AIRequestError` referenced by import).
- Backend controllers use `try/catch`, log with `console.log(error)`, and return JSON errors. Newer/AI code uses shared helpers `successResponse`/`errorResponse` (`backend/controller/ai/aiController.ts`, `backend/utils/api/apiResponse.ts`); older auth paths often return `res.status(...).json(...)` directly (`backend/controller/authController.tsx`).
- Validation is manual/in-controller (type checks, required-field checks, role allowlists) rather than schema-middleware based (`backend/controller/authController.tsx`).
- Background workers log job lifecycle and swallow publish failures after DB write when appropriate (`backend/workers/notificationWorkers.ts` catches publish errors but keeps notification saved).

## Logging

**Framework:** `console` (`console.log`, `console.error` patterns not standardized; observed `console.log`).

**Patterns:**
- Log errors in `catch` blocks and continue with user-safe error responses (`backend/controller/authController.tsx`, `backend/controller/ai/aiController.ts`).
- Log queue/worker lifecycle events: job added, started, saved, published, completed, failed, shutdown (`backend/queues/producer/notificationProducer.ts`, `backend/workers/notificationWorkers.ts`).
- Avoid logging secrets; auth middleware clears cookie and returns generic auth/config errors (`backend/middleware/requireAuth.tsx`). Do not log token/cookie values.

## Comments

**When to Comment:**
- Comments are sparse and used for section markers or short intent notes, not exhaustive documentation (`api/admin/dashboard/api.ts` has `// Admin Dashboard stats`; `api/restaurantOwner/api.ts` has `// menu category`; `backend/server.ts` has route-group comments).
- Commented-out legacy code exists in AI controller as historical context (`backend/controller/ai/aiController.ts`), but new code should prefer removal over keeping dead blocks unless there is a clear reason.

**JSDoc/TSDoc:**
- Not used in sampled source files. Types are expressed via TypeScript aliases/interfaces and function signatures (`api/api.ts`, `backend/model/restaurantOwner/types/types.ts`).

## Function Design

**Size:** Functions are generally small-to-medium and single-purpose; larger orchestration lives in service/controller functions such as `sendMessage` (`backend/service/ai/aiService.ts`) and `login` (`backend/controller/authController.tsx`).

**Parameters:** Prefer typed object/data parameters for API payloads and explicit IDs/session identifiers for operations (`registerCustomer(data: RegisterCustomer)`, `getConversationMessages(sessionId: string)`, `updateMyMenuCategory(id, data)`).

**Return Values:** 
- Frontend API functions return parsed domain data (`Promise<Restaurant[]>`, `Promise<NotificationResponse>`) or throw on failure (`api/api.ts`, `api/notification/api.ts`).
- Backend controllers return Express responses via `return res.status(...).json(...)` / `return successResponse(...)` / `return errorResponse(...)` consistently within a branch (`backend/controller/ai/aiController.ts`).

## Module Design

**Exports:**
- Named exports are the default for API functions, stores, utilities, and most backend modules (`api/ai/api.ts`, `store/admin/customerStore.ts`, `backend/utils/api/apiResponse.ts`).
- Default exports are used for Next.js pages/layouts/config and some route/router modules (`app/layout.tsx`, `app/(admin)/layout.tsx`, `backend/route/authRoutes.ts`, `next.config.ts`).

**Barrel Files:**
- No barrel-file pattern observed. Imports target concrete files directly (e.g., `@/api/admin/dashboard/api`, `@/backend/route/authRoutes`).

## Frontend State & UI Patterns

**State:**
- Global client state uses Zustand stores with `create`, typed store shape, and simple setters/actions (`store/admin/customerStore.ts`, `store/admin/restaurantStore.ts`).
- Local async/UI state is handled in components with React hooks (see `component/customer/ai-assistent/AIAssistant.tsx`).

**UI Composition:**
- Shared UI primitives follow shadcn/ui + class-variance-authority pattern in `components/ui/*` (`components/ui/button.tsx` exports `Button` and `buttonVariants`).
- `lib/utils.ts` re-exports `cn` from the `cn` package (`export { cn } from "cn"`), while `components.json` also points utils alias to `@/lib/utils`; note `components/ui/button.tsx` currently imports `cn` directly from `"cn"` (minor inconsistency to normalize when touching).

**Data Fetching:**
- Frontend uses native `fetch` wrappers in `api/*` modules with `credentials: "include"` for cookie-authenticated backend calls (`api/api.ts`, `api/ai/api.ts`).
- Server-side Next.js code can forward cookies manually for backend auth (`api/admin/dashboard/api.ts` uses `cookies()` and `Cookie` header; `app/(admin)/layout.tsx` loads current user via `getCurrentUser`).

## Backend Architecture Patterns

**Layering:**
- Request flow is route -> middleware -> controller -> service/model/queue producer -> Prisma/Redis/external service.
- Routes are thin Express routers (`backend/route/authRoutes.ts`, mounted in `backend/server.ts`).
- Auth/RBAC middleware is explicit (`backend/middleware/requireAuth.tsx`, `backend/middleware/requireRole.tsx` as present in tree).

**API/Response Shape:**
- Shared success/error response helpers exist (`backend/utils/api/apiResponse.ts`) but are not used uniformly across all controllers.
- SSE is used for AI streaming responses (`backend/controller/ai/aiController.ts` sets `text/event-stream` and emits progress/complete/error events).

**Background Work:**
- BullMQ queues/workers are used for email, notifications, and invitation acceptance (`backend/queues/notificationQueue.ts`, `backend/queues/producer/notificationProducer.ts`, `backend/workers/notificationWorkers.ts`).
- Workers load env (`../config/env`), use Redis connections from `backend/lib/redis`, and implement graceful shutdown on `SIGINT`/`SIGTERM` (`backend/workers/notificationWorkers.ts`).

---

*Convention analysis: 2026-12-06*
