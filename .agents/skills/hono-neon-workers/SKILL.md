---
name: hono-neon-workers
description: Build and modify REST API endpoints, schemas, middleware, services, and repositories in OpenAPIHono on Cloudflare Workers using Neon Postgres and strict TypeScript conventions.
---

# Hono + Neon Workers Skill

Follow these conventions whenever creating or updating routes, handlers, schemas, middleware, services, or repositories in this project.

## 1. Project Architecture (Strict One-Way Flow)
Every resource must follow this exact one-way flow:

`Routes (validation)` → `Handlers (HTTP)` → `Services (business logic)` → `Repositories (SQL)`

- `src/index.ts` — `OpenAPIHono` entrypoint, `/api/v1` base path, global middleware, `/api/v1/doc` & `/api/v1/ui`, `app.onError`, `app.notFound`, and route mounting.
- `src/routes/<resource>.route.ts` — Route definitions (`createRoute` / OpenAPI specs + Zod validation).
- `src/handlers/<resource>.handler.ts` — Thin HTTP layer: read validated input, call services, return via `src/lib/response.ts`.
- `src/schemas/<resource>.schema.ts` — Zod schemas for params, query, request body, and response payloads (`z.infer`).
- `src/services/<resource>.service.ts` — Business logic only. Never pass Hono `Context` (`c`).
- `src/repositories/<resource>.repository.ts` — Parameterized raw SQL against Neon Postgres (`src/lib/db.ts`).
- `src/middleware/` — Auth, rate limiting, and role checks.
- `src/lib/response.ts` — Response helpers (`ok`, `created`, `paginated`, `fail`).
- `src/lib/error.ts` — Typed `AppError` and `mapPostgresError`.
- `sql/migrations/` — Raw PostgreSQL migration files.

## 2. Routing & RPC Type Inference
- Use `OpenAPIHono<{ Bindings: Env; Variables: Variables }>()`.
- Keep new endpoints under `/api/v1` and export `AppType` from the chained route builder so RPC inference stays intact.
- Keep OpenAPI route specs in `src/routes/<resource>.route.ts` so `/api/v1/doc` and `/api/v1/ui` stay accurate.

## 3. Responses & Error Handling
- Always use `ok`, `created`, `paginated`, and `fail` from `src/lib/response.ts`—never raw `c.json(...)` in handlers or routes.
- Throw `AppError` (or let `HTTPException` / Postgres errors bubble) so `app.onError` in `src/index.ts` formats them consistently via `fail(...)`.
- Never leak stack traces or raw DB errors.

## 4. Forbidden Patterns
- **No** raw `c.json(...)` outside `src/lib/response.ts`.
- **No** `db.ts` imports or SQL inside `routes/` or `handlers/`.
- **No** Hono `Context` (`c`) inside `services/` or `repositories/`.
- **No** manual `try/catch` in handlers just to return error JSON.
- **No** `process.env` inside handlers or services; use `c.env`.

## 5. Checklist Before Finishing a Feature
1. Zod schemas in `src/schemas/<resource>.schema.ts` with inferred types.
2. Parameterized SQL in `src/repositories/<resource>.repository.ts` (+ `sql/migrations/` if schema changed).
3. Business logic in `src/services/<resource>.service.ts` throwing `AppError` on expected failures.
4. Thin handler in `src/handlers/<resource>.handler.ts` returning via `ok` / `created` / `paginated`.
5. Route wired under `/api/v1` and verified with typecheck.
