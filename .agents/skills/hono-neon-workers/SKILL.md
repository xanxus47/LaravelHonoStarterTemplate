---
name: hono-rest-api
description: Build and modify REST API endpoints, validation schemas, middleware, and services in Hono using strict TypeScript conventions and OpenAPI documentation.
---

# Hono REST API Skill

Follow these conventions whenever creating or updating routes, handlers, schemas, middleware, or database queries in this Hono project.

## 1. Project Architecture
Keep HTTP routing, validation, business logic, and data access separated:
- `src/index.ts` — App entrypoint, global middleware (logger, CORS, error handler), and route mounting.
- `src/routes/<resource>.route.ts` — Route definitions and OpenAPI route specs.
- `src/handlers/<resource>.handler.ts` — Thin HTTP handlers: parse validated input, call services, return typed JSON responses.
- `src/schemas/<resource>.schema.ts` — Zod schemas for params, query, request body, and response payloads.
- `src/services/<resource>.service.ts` — Business logic and database operations (no `c` / `Context` object passed here).
- `src/middleware/` — Custom middleware (auth, rate limiting, role checks).
- `src/lib/` — Shared utilities (DB client, custom HTTP errors, response helpers).

## 2. Routing & Chaining Rules (For Hono RPC Type Inference)
- Always chain route methods (`.get()`, `.post()`, `.put()`, `.delete()`) on a `new Hono()` (or `OpenAPIHono`) instance and export the route type (`export type AppType = typeof routes`) so Hono RPC clients keep end-to-end type safety.
- Group routes by resource and mount them cleanly in `src/index.ts` via `app.route('/api/v1/<resource>', resourceRoutes)`.
- Never put raw SQL or complex business logic directly inside route callbacks.

## 3. Validation & OpenAPI Docs (FastAPI-Style)
- Validate all incoming `json`, `query`, and `param` inputs using `@hono/zod-validator` or `@hono/zod-openapi`.
- Define reusable Zod schemas in `src/schemas/<resource>.schema.ts` and infer TypeScript types with `z.infer<typeof Schema>` instead of duplicating interfaces.
- When using `@hono/zod-openapi`, attach `createRoute(...)` definitions to every endpoint so `/doc` (OpenAPI JSON) and `/ui` (Swagger UI / Scalar) stay automatically synced with your schemas.

## 4. Standardized JSON Responses & Error Handling
- Return consistent JSON envelopes for all endpoints:
  - Success: `{ "success": true, "data": <payload> }`
  - Error: `{ "success": false, "error": { "code": "<ERROR_CODE>", "message": "<Human readable message>" } }`
- Use `HTTPException` from `hono/http-exception` for expected HTTP errors (400, 401, 403, 404, 409) and handle all uncaught errors in a single `app.onError(...)` handler in `src/index.ts`.
- Never leak stack traces or raw database errors in production responses.

## 5. Runtime & Environment Variables
- Never hardcode secrets or read `process.env` directly inside handlers/services if targeting multi-runtime portability (Cloudflare Workers, Bun, Node.js).
- Type bindings via `new Hono<{ Bindings: Env; Variables: Variables }>()` and read env vars from `c.env`.

## 6. Checklist Before Finishing a New Feature
1. Zod request and response schemas exist in `src/schemas/`.
2. Business logic lives in `src/services/` without depending on Hono `Context`.
3. Route is mounted in `src/index.ts` under `/api/v1/...`.
4. Error cases (not found, unauthorized, validation failure) return proper HTTP status codes and standard JSON error format.
5. Add or update integration tests using `app.request(...)` in `tests/`.
