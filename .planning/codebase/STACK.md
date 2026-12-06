---
last_mapped_commit: d610db12502d3906d6db994e90071dd4e687d65e
last_mapped_at: 2026-12-06
---
<!-- refreshed: 2026-12-06 -->
# Technology Stack

**Analysis Date:** 2026-12-06

FoodieBite is one repository containing two deployable Node applications that share a single MySQL database:

- **Frontend** — Next.js App Router app at the repo root (`app/`, `component/`, `components/`, `api/`, `store/`, `lib/`, `utils/`).
- **Backend** — Express REST/SSE API plus BullMQ workers under `backend/` (`backend/server.ts`, `backend/route/`, `backend/controller/`, `backend/model/`, `backend/service/`, `backend/queues/`, `backend/workers/`, `backend/agent/`).

There is no npm workspace: `package.json` at the root and `backend/package.json` are independent, each with its own `package-lock.json`.

## Languages

**Primary:**
- TypeScript 5 (`^5`) — all frontend and backend source; strict mode in both tsconfigs.
- TSX / React — all UI in `app/**/*.tsx`, `component/**/*.tsx`, `components/ui/**/*.tsx`; two backend files use `.tsx` extensions despite containing no JSX (`backend/middleware/requireAuth.tsx`, `backend/middleware/requireRole.tsx`, `backend/controller/authController.tsx`, `backend/controller/notification/notificationController.tsx`).

**Secondary:**
- CSS — Tailwind CSS 4 utility classes plus `app/globals.css` (`@import "tailwindcss"`, `@theme` tokens, `@custom-variant dark`).
- SQL — via Prisma migrations only (`backend/prisma/migrations/`); no hand-written queries.
- JavaScript (config only) — `eslint.config.mjs`, `backend/ecosystem.config.cjs`.

## Runtime

**Environment:**
- Node.js — version not pinned (no `.nvmrc`, `.node-version`, or `engines` field). Next.js 16.4.6 requires Node 20+; Prisma 7 also requires a modern LTS.
- Backend tsconfig targets `ES2020` / CommonJS (`backend/tsconfig.json`); frontend targets `ES2017` / ESNext bundler resolution (`tsconfig.json`).

**Package Manager:**
- npm — lockfiles present at `package-lock.json` and `backend/package-lock.json`.
- No workspace tooling, Turborepo, pnpm workspaces, or Lerna in use.

**Ports:**
- Frontend dev server: `3000` (CORS origin hard-coded to `http://localhost:3000` in `backend/server.ts`).
- Backend API: `4000` (hard-coded `const PORT = 4000` in `backend/server.ts`, also in `backend/.env.example`).

## Frameworks

**Core:**
- Next.js `16.4.6` — App Router with route groups `app/(admin)`, `app/(customer)`, `app/(public)`, `app/(restaurantowner)`, `app/(deliverypartner)`; React Server Components used for role-gating (`component/auth/RoleGuard.tsx` uses `next/headers` + `redirect`).
- React `19.3.0` / `react-dom` `19.3.0` — client components marked `"use client"`.
- Express `5.3.0` — backend HTTP server in `backend/server.ts`; routers under `backend/route/`.
- Prisma `7.10.1` (`@prisma/client` + `prisma` CLI + `@prisma/adapter-mariadb`) — MySQL datasource, generated client output at `backend/prisma/generated/prisma`.
- Google ADK `@google/adk` `2.5.0` — LLM agent framework powering the customer AI assistant (`backend/agent/`, `backend/tools/`, `backend/service/ai/`).
- Tailwind CSS `4` with `@tailwindcss/turbopack` — no `tailwind.config.*`; theme tokens live in `app/globals.css`, loaded via Turbopack CSS rule in `next.config.ts`.

**Testing:**
- Not detected. No Jest, Vitest, Playwright, Cypress, or Testing Library dependency or config; no `*.test.*` / `*.spec.*` files in tracked source.

**Build/Dev:**
- Turbopack — `next dev` / `next build` on Next 16; explicit CSS loader rule in `next.config.ts`.
- `tsx` `4.23.15` — runs backend TypeScript directly, including workers (`tsx watch server.ts`).
- `tsc` + `tsc-alias` `1.9.11` — production build to `backend/dist` with `@/backend/*` alias resolution (`npm run build` in `backend/package.json`).
- ESLint `9` flat config — `eslint.config.mjs` extends `eslint-config-next/core-web-vitals` and `eslint-config-next/typescript`.
- PM2 — `backend/ecosystem.config.cjs` defines three forked processes: `foodiebite-api` (`dist/server.js`), `foodiebite-email-worker` (`dist/workers/emailWorkers.js`), `foodiebite-notification-worker` (`dist/workers/notificationWorkers.js`).
- Prisma CLI 7 — scripts `prisma:generate`, `prisma:migrate`, `prisma:deploy`, `prisma:push`, `prisma:pull`, `prisma:status`, `prisma:seed`, `prisma:studio` in `backend/package.json`; config in `backend/prisma.config.ts` (seed command `tsx prisma/seed.ts`).

## Key Dependencies

**Frontend critical:**
- `zustand` `^5.1.0` — admin client state (`store/admin/customerStore.ts`, `store/admin/restaurantStore.ts`).
- `react-hook-form` `^7.91.0` + `@hookform/resolvers` `^6.0.2` + `zod` `^4.6.7` — form state and schema validation.
- `@base-ui/react` `^1.9.0` + `shadcn` `^4.23.0` + `class-variance-authority` `^0.7.1` + `cn` `^0.5.2` — UI primitives in `components/ui/` (shadcn style `base-nova`, base color `neutral`, `components.json`).
- `lucide-react` `^1.66.0` — icon library configured in `components.json`.
- `recharts` `^3.10.1` — admin analytics charts (`component/admin/RevenueAnalytics.tsx`, `OrderStatusAnalytics.tsx`, `components/ui/chart.tsx`).
- `leaflet` `^1.9.4` + `react-leaflet` `^5.0.0` — delivery tracking map (`component/admin/delivery/tracking/MapView.tsx`, `MapWrapper.tsx`, `DeliveryMap.tsx`).
- `react-markdown` `^10.1.0` + `remark-gfm` `^4.0.1` — renders AI assistant replies (`component/customer/ai-assistent/AIAssistent.tsx`).
- `sonner` `^2.0.8` — toast notifications; global `<Toaster richColors position="bottom-right" />` in `app/layout.tsx`.
- `tw-animate-css` `^1.4.0` — animation utilities imported in `app/globals.css`.

**Backend critical:**
- `bcryptjs` `^3.0.3` — password hashing (cost factor 12 in `backend/controller/authController.tsx`).
- `jsonwebtoken` `^9.0.3` — signs/verifies the `token` cookie JWT (`backend/controller/authController.tsx`, `backend/middleware/requireAuth.tsx`).
- `bullmq` `^6.7.10` + `ioredis` `^6.1.0` — background queues and Redis pub/sub (`backend/queues/`, `backend/workers/`, `backend/lib/redis.ts`).
- `nodemailer` `^10.6.1` — SMTP email delivery (`backend/utils/email/email.ts`).
- `multer` `^2.5.0` — multipart image uploads (`backend/middleware/restaurantUploads.tsx`, `backend/middleware/menuItemUploads.ts`).
- `cors` `^2.8.6` — `backend/server.ts` with `origin: "http://localhost:3000"`, `credentials: true`.
- `dotenv` `^18.0.10` — loaded in `backend/config/env.ts` and `backend/lib/prisma.ts`.
- `zod` `^4.6.7` — AI tool parameter schemas (`backend/tools/zodValidationParams/`).

**Infrastructure:**
- MySQL database accessed through the MariaDB driver adapter (`PrismaMariaDb` in `backend/lib/prisma.ts`).
- Redis required for BullMQ and for notification SSE fan-out.
- SMTP server required (defaults in `backend/.env.example` point at Gmail).
- Google Gemini API key (`GEMINI_API_KEY`) consumed through `@google/adk`.

## Configuration

**Environment:**
- Frontend env: `.env` / `.env.example` at repo root; only documented variable is `NEXT_PUBLIC_API_URL` (used in every `api/**/api.ts` file and for image URLs in `component/restaurant/profile/RestaurantBasicInfo.tsx`, `component/restaurant/menu/items/MenuItemTable.tsx`, `component/admin/restaurants/RestaurantReviewDialog.tsx`).
- Backend env: `backend/.env` / `backend/.env.example` with `PORT`, `NODE_ENV`, `FRONTENDPORT`, `FRONTEND_URL`, `JWT_SECRET`, `DB_URL`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `REDIS_HOST`, `REDIS_PORT`, `GEMINI_API_KEY`.
- Both `.env` files exist locally and are gitignored via `.env*` (with `!.env.example`) in `.gitignore`. Contents were not read.

**Build:**
- `next.config.ts` — `cacheComponents: false`, `partialPrefetching: false`, `experimental.agentUpgrade: "security"`, `images.dangerouslyAllowLocalIP: true`, `images.remotePatterns` for `media.istockphoto.com`, `images.pexels.com`, `content.jdmagicbox.com`, `images.unsplash.com`, and `http://localhost:4000/uploads/**`, plus the `*.css` Turbopack loader.
- `tsconfig.json` — path alias `@/* -> ./*`; includes `.next/types` and `.next/dev/types` generated types; `next` TS plugin enabled.
- `backend/tsconfig.json` — path alias `@/backend/* -> ./*`, `rootDir: "."`, `outDir: "dist"`.
- `components.json` — shadcn `base-nova` style, `rsc: true`, CSS at `app/globals.css`, aliases `@/components`, `@/components/ui`, `@/lib/utils`, `@/hooks` (no `hooks/` directory exists yet).
- `backend/prisma.config.ts` — schema/migrations paths, seed command, `datasource.url = env("DB_URL")`, and `experimental.externalTables` listing ADK-owned tables (`adk_internal_metadata`, `app_states`, `events`, `sessions`, `user_states`) as externally managed.

**Scripts:**

Frontend (`package.json`):
```bash
npm run dev     # next dev
npm run build   # next build
npm run start   # next start
npm run lint    # eslint
```

Backend (`backend/package.json`):
```bash
npm run server          # tsx watch server.ts
npm run start           # tsx server.ts
npm run build           # tsc && tsc-alias -p tsconfig.json --resolve-full-paths
npm run prisma:generate # prisma generate
npm run prisma:migrate  # prisma migrate dev
npm run prisma:deploy   # prisma migrate deploy
npm run prisma:seed     # prisma db seed
npm run prisma:studio   # prisma studio
```

There is no script that starts the BullMQ workers in development; they are launched directly (e.g. `tsx workers/emailWorkers.ts`) or via PM2 from `dist/` in production.

## Platform Requirements

**Development:**
- Node.js 20+ with npm.
- Running MySQL instance reachable via `DB_URL`.
- Running Redis instance (`REDIS_HOST` / `REDIS_PORT`).
- SMTP credentials for email flows.
- `GEMINI_API_KEY` for the AI assistant.
- Two terminals expected: `npm run dev` at root, `npm run server` inside `backend/`.

**Production:**
- Next.js frontend — no deployment config committed (`vercel.json` absent; `README.md` is the stock create-next-app text suggesting Vercel).
- Backend — PM2 with `backend/ecosystem.config.cjs` running the compiled `dist/` output: API process, email worker, notification worker.
- Uploaded files are written to `backend/public/uploads/{restaurants,menu-items}` and must persist on disk across deploys; the frontend references them at `${NEXT_PUBLIC_API_URL}/uploads/...`.
- No Dockerfile, docker-compose, or CI pipeline detected (`.github/` absent; the only Dockerfiles on disk are inside `node_modules`).

---

*Stack analysis: 2026-12-06*
