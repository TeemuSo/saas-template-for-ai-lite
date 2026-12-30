# SaaS Template Lite

A small Next.js starter for paid web apps: sign-in, one-time Stripe payments, and a Supabase database with access rules already in place. Built to be easy for AI coding assistants to read and change.

[Live demo](https://saas-template-for-ai-lite.vercel.app) · [Video walkthrough](https://youtu.be/hLDD-ho_o4Y) · [Full setup guide](./SETUP.md)

![Landing page of the template](./public/app_screenshot.png)

## What you get

- **Authentication**: email and password, Google sign-in, email confirmation, password reset
- **Payments**: Stripe Checkout for one-time payments, with a signed webhook that grants access
- **Database security**: row level security, so users read only their own rows and can't grant themselves access
- **AI instructions**: one [AGENTS.md](./AGENTS.md), used by Claude Code, Cursor and other tools
- **Tests and CI**: payments, access control and redirects are tested on every push
- **UI**: Tailwind CSS 4 and Radix components, rebranded by changing two colors

Subscriptions, email sending and an admin panel are not included.

## Quick start

This gets you running **without payments**. You need [Node.js 22+](https://nodejs.org), [pnpm](https://pnpm.io/installation) and a free [Supabase](https://supabase.com) project.

**1. Get the code**

```bash
git clone https://github.com/TeemuSo/saas-template-for-ai-lite.git
cd saas-template-for-ai-lite
pnpm install
cp .env.example .env.local
```

**2. Add your Supabase keys** to `.env.local`: the project URL, anon key and service role key, from your project's API settings.

**3. Create the database**

```bash
# Give every new user access without paying. Skip this line if you want payments.
cp supabase/optional_migrations/*.sql supabase/migrations/

npx supabase login
npx supabase link --project-ref your-project-id
npx supabase db push
```

**4. Allow local sign-in links.** In Supabase, under **Authentication → URL Configuration**, add `http://localhost:3000/**` to the redirect URLs.

**5. Start it**

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000), create an account, and you'll land in `/app`.

To charge for access, follow [SETUP.md](./SETUP.md).

## Make it yours

| Change | File |
| --- | --- |
| Your product | `app/app/page.tsx` |
| Landing page | `components/hero-section.tsx`, `components/features-section.tsx` |
| Brand colors | `--primary` and `--neutral` in `app/globals.css` |
| Name and page title | `app/layout.tsx`, `components/header.tsx`, `components/footer.tsx` |
| Privacy policy and terms | `app/privacy/page.tsx`, `app/terms/page.tsx` (placeholders, not legal advice) |

## Project structure

```
app/
  (login)/      sign-in, sign-up, password reset
  api/          API routes, including Stripe checkout and webhook
  app/          pages for paying users
  auth/         sign-in callback
components/     landing page, header, footer, and ui/ primitives
lib/
  auth/         who the user is and what they can see
  db/           writes made by the system, such as granting access
  payments/     Stripe client
  supabase/     database clients and types
supabase/       database schema and access rules
tests/          automated tests
```

## Documentation

- [SETUP.md](./SETUP.md): payments, Google sign-in, deployment, troubleshooting
- [STYLING.md](./STYLING.md): colors, components, animation
- [lib/auth/README.md](./lib/auth/README.md): protecting pages and API routes
- [lib/db/README.md](./lib/db/README.md): schema, access rules, adding tables

## Need help building?

I offer 1-to-1 mentoring, application reviews and full MVP builds. See [Proto to MVP](https://teemusormunen.centrive.ai/mvp).

Found a bug or stuck on setup? [Open an issue](https://github.com/TeemuSo/saas-template-for-ai-lite/issues).

## License

[MIT](./LICENSE)
