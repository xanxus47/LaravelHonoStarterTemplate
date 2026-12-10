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

Architecture & Conventions
Every resource follows a strict one-way flow:
Routes (validation) → Handlers (HTTP) → Services (business logic) → Repositories (SQL)
