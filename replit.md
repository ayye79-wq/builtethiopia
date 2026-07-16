# EthioAtlas

Ethiopia's AI-powered national transformation platform — a digital atlas for discovering development projects, heritage sites, tourism assets, and investment opportunities across Ethiopia.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/ethioatlas run dev` — run the frontend (port 22023)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string
- Required env: `AI_INTEGRATIONS_OPENAI_BASE_URL`, `AI_INTEGRATIONS_OPENAI_API_KEY` — Replit AI integration for chat

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite, Tailwind CSS, Framer Motion, react-leaflet (map), wouter (routing)
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- AI Chat: OpenAI via Replit AI Integrations
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — API contract (source of truth)
- `lib/db/src/schema/` — DB schema: categories, regions, projects, attractions, chat_messages
- `artifacts/api-server/src/routes/` — Express route handlers: projects, categories, regions, attractions, stats, chat
- `artifacts/ethioatlas/src/` — React frontend

## Architecture decisions

- OpenAPI-first: all API contracts live in `lib/api-spec/openapi.yaml` and are code-generated into typed hooks and Zod validators
- Map data uses a lightweight `/projects/map` endpoint returning only coordinates + minimal metadata for performance
- AI chat uses OpenAI via Replit AI Integrations — no user API key required, billed to Replit credits
- Featured projects flag drives the home page showcase — toggle `featured` column in DB
- Chat sessions identified by client-generated UUID (crypto.randomUUID()), no auth required

## Product

- **Interactive Map** (`/map`) — all projects rendered as color-coded markers by category; filter by category/region/status; click to view project summary
- **Project Explorer** (`/explore`) — searchable/filterable grid of all projects with status badges
- **Project Detail** (`/projects/:id`) — full project profile with before/after image slider, nearby attractions, historical significance
- **AI Assistant** (`/chat`) — conversational guide for tourism planning, investment queries, and project discovery powered by GPT
- **Tourism Explorer** (`/tourism`) — tourism and heritage projects with attraction listings
- **Investment Portal** (`/investment`) — investment opportunities with regional stats

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- Run `pnpm --filter @workspace/api-spec run codegen` after any OpenAPI spec change — it also runs `typecheck:libs`
- The `/projects/map` and `/projects/featured` routes must be defined BEFORE `/projects/:id` in Express to avoid route conflicts
- react-leaflet has peer dep warnings against React 19 but works correctly at runtime

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
