# Laravel Hono Starter Pack

An opinionated, edge-first REST API starter template built with **Hono**, **Neon Serverless Postgres**, **Cloudflare Workers** (`cf` CLI + Vite), and **Bun**—structured with Laravel-inspired separation of concerns and AI-agent conventions (`AGENTS.md` + `SKILL.md`).

## Tech Stack

- **Runtime & Package Manager:** [Bun](https://bun.sh)
- **Web Framework:** [Hono](https://hono.dev)
- **Edge Platform:** [Cloudflare Workers](https://workers.cloudflare.com) (`cf` CLI & `@cloudflare/vite-plugin`)
- **Database:** [Neon Postgres](https://neon.tech) (`@neondatabase/serverless`, parameterized raw SQL)
- **Validation:** [Zod](https://zod.dev) (`@hono/zod-validator`)

## Project Structure

```text
├── .agents/
│   └── skills/
│       └── hono-neon-workers/
│           └── SKILL.md        # Architectural & SQL rules for AI coding agents
├── sql/
│   └── migrations/             # Raw Postgres SQL migrations
├── src/
│   ├── handlers/               # HTTP request/response orchestration
│   ├── lib/
│   │   ├── db.ts               # Neon serverless client helper (getDb)
│   │   ├── error.ts            # Typed AppError classes & Postgres error mapping
│   │   └── response.ts         # Unified { success, data } / { success, error } helpers
│   ├── middleware/             # Auth, rate-limiting, and request middleware
│   ├── repositories/           # Parameterized raw SQL queries
│   ├── routes/                 # Hono route definitions & Zod validation
│   ├── schemas/                # Zod input/output schemas & inferred types
│   ├── services/               # Business logic & domain rules
│   ├── types/                  # Shared Hono Variables & domain types
│   └── index.ts                # Worker entrypoint, basePath, & global error handler
├── AGENTS.md                   # Agent runtime & Cloudflare CLI rules
├── cloudflare.config.ts        # Worker entrypoint & bindings configuration
└── vite.config.ts              # Vite + Cloudflare plugin config
```

## Architecture & Conventions

Every resource follows a strict one-way flow:

```text
Routes (validation) → Handlers (HTTP) → Services (business logic) → Repositories (SQL)
```

### Standard Response Envelopes

All endpoints return a consistent JSON contract via `src/lib/response.ts` and centralized `app.onError` handling:

- **Success:**
  ```json
  {
    "success": true,
    "data": {}
  }
  ```
- **Paginated:**
  ```json
  {
    "success": true,
    "data": [],
    "meta": { "page": 1, "limit": 20, "total": 100 }
  }
  ```
- **Error:**
  ```json
  {
    "success": false,
    "error": {
      "code": "RESOURCE_NOT_FOUND",
      "message": "Item not found"
    }
  }
  ```

## Getting Started

### 1. Install Dependencies

```bash
bun install
```

### 2. Configure Local Secrets

Create a `.dev.vars` file in the project root (gitignored) and add your Neon connection string:

```env
DATABASE_URL=postgresql://user:password@ep-xxxx.us-east-2.aws.neon.tech/neondb?sslmode=require
```

### 3. Generate Cloudflare Types

Bindings and secrets are declared in `cloudflare.config.ts`. Whenever you update `cloudflare.config.ts`, regenerate `.cloudflare/types` and run typechecking:

```bash
bun run typecheck
```

Then pass the generated `Env` type when instantiating Hono in `src/index.ts`:

```ts
const app = new Hono<{ Bindings: Env; Variables: Variables }>();
```

### 4. Run Local Development Server

```bash
bun run dev
```

### 5. Build & Deploy

```bash
bun run build
bun run deploy
```

## AI-Assisted Development

This repository includes `AGENTS.md` and `.agents/skills/hono-neon-workers/SKILL.md`. Compatible coding agents automatically follow these instructions when scaffolding new endpoints, validation schemas, services, and SQL queries.
