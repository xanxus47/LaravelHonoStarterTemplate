# AGENTS.md

A [Hono](https://hono.dev) app on Cloudflare Workers using Neon Postgres (`@neondatabase/serverless`). The Hono app is `src/index.ts` (default export); `cloudflare.config.ts` declares it as the Worker's entrypoint, and Vite (`@cloudflare/vite-plugin`) builds it.

## Architecture & Code Conventions

Before creating, modifying, or refactoring any endpoints, validation schemas, middleware, or database queries, read and strictly follow `.agents/skills/hono-neon-workers/SKILL.md`.

## Run (Bun)

This project uses **Bun** (`bun.lock`). Always use `bun` and `bunx`—never `npm`, `npx`, `yarn`, or `pnpm`.

- `bun install`
- `bun run dev` starts `cf dev`. It is for humans; do not start it to check your work.
- `bun run build` builds; `bun run deploy` deploys with the `cf` CLI.
- `bun run typecheck` regenerates `.cloudflare/types` from `cloudflare.config.ts` and runs TypeScript checks.

## Cloudflare (`cf` CLI & `cloudflare.config.ts`)

- This project uses the `cf` CLI and `cloudflare.config.ts`, **not** `wrangler`. Do not add a `wrangler.toml` or `wrangler.jsonc`.
- `cf` is in beta. Run `bunx cf --help` first; it shows how to find a command with `cf cli search`.
- Bindings (KV, D1, R2, vars, secrets) are declared in `cloudflare.config.ts` with the `bindings` helpers from `cf/config`.
- After changing `cloudflare.config.ts`, run `bun run typecheck` (it regenerates `.cloudflare/types`) and use the generated `Env` type: `new Hono<{ Bindings: Env; Variables: Variables }>()`. **Never write the `Env` bindings type by hand.**
- Hono CLI runs the app through Vite, so `c.env` has the real local bindings automatically.
- `bindings` is imported from `cf/config`: `bindings.kv()`, `bindings.d1()`, `bindings.r2()`, `bindings.text('value')`, `bindings.secret()`. Local bindings need no IDs or options, and Hono CLI uses local namespaces, so there is no need to read the `cf/config` types. Do not create Cloudflare resources (KV, D1, R2) or set IDs unless the user asks.
- Secrets (such as `DATABASE_URL` for Neon or JWT signing keys) are declared as `bindings.secret()` in `cloudflare.config.ts`. Put local values in `.dev.vars` as `NAME=value`; the file is gitignored.

## Hono CLI

Run `bunx hono --help` first, and use the Hono CLI (`bunx hono request ...`) to test endpoints instead of starting a dev server.

## Docs

Fetch https://hono.dev/llms.txt to find the page, then fetch it with the `Accept: text/markdown` header, for example `curl -H "Accept: text/markdown" https://hono.dev/docs/guides/best-practices`.

For Cloudflare (bindings, the `cf` CLI, Workers APIs), start from https://developers.cloudflare.com/llms.txt; its pages also serve markdown with `Accept: text/markdown`.
