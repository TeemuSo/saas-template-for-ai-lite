# AGENTS.md

Instructions for AI assistants working in this repo. `CLAUDE.md` and `.cursor/rules/` point here.

## Stack

Next.js 15 (App Router), TypeScript, Supabase (Postgres and Auth), Stripe one-time payments, Tailwind CSS 4, Radix UI / shadcn. Package manager: **pnpm**. Node 22 or newer.

## Commands

```bash
pnpm dev         # development server
pnpm typecheck   # TypeScript
pnpm test        # automated tests, no accounts or keys needed
pnpm build       # production build
pnpm db:types    # regenerate lib/supabase/database.types.ts from the linked project
```

Run `pnpm typecheck`, `pnpm test` and `pnpm build` before you call a change done. CI runs the same three.

## Where things go

| What | Where |
| --- | --- |
| Page for paying users | `app/app/<route>/page.tsx` |
| Public page | `app/<route>/page.tsx` |
| API route | `app/api/<route>/route.ts` |
| Component | `components/`, shared primitives in `components/ui/` |
| Reading data as the user | `lib/auth/dal.ts` |
| Writing data as the system | `lib/db/queries.ts` |
| Settings and required secrets | `lib/config.ts` |
| Colors, radius, animation | `app/globals.css` |
| Database schema and access rules | `supabase/migrations/` |

## Auth

`middleware.ts` redirects signed-out visitors early. It is a convenience, not the security boundary. The boundary is `lib/auth/dal.ts` plus row level security:

- `getUser()`: signed-in user and their database row, or redirect to sign-in
- `getUserWithAccess()`: the same, and requires paid access
- `getOptionalUser()`: returns `null` instead of redirecting
- `getApiUser()`: for API routes, throws `Authentication required` instead of redirecting

`useAuth()` in client components is for display only.

## Rules

1. **Only the server grants access.** `has_access` and `stripe_customer_id` are written with the service role, from the Stripe webhook and checkout route. Never give `anon` or `authenticated` write permission on `users` or `purchases`.
2. **Guard pages that load private data.** `app/app/layout.tsx` guards `/app/*`, but layouts don't re-run on client-side navigation. Call `getUserWithAccess()` in the page too; it is memoized per request.
3. **New tables need row level security.** Enable it in the same migration that creates the table, add policies, and extend `tests/database-access.test.ts`.
4. **`createServiceClient()` bypasses row level security.** Use it only in system code, never with an unchecked user-supplied ID.
5. **Never trust redirect targets.** Pass them through `safeRedirectPath()` from `lib/utils.ts`.
6. **Schema changes are new migration files.** Don't edit a migration that has been applied.
7. **Mutations go through API routes.** This template has no Server Actions.
8. **Secrets stay on the server.** Read them with `requireEnv()`, and add new variables to `.env.example`.

`middleware.ts` rate-limits `/api/*`, except the health check and Stripe webhook. The counter lives in memory, so each server instance counts separately. Use a shared store such as Redis if you need a strict limit.

## More detail

[SETUP.md](./SETUP.md) · [STYLING.md](./STYLING.md) · [lib/auth/README.md](./lib/auth/README.md) · [lib/db/README.md](./lib/db/README.md)
