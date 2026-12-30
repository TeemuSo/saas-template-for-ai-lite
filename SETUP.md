# Setup guide

The full setup, with payments. To try the template without Stripe, use the [Quick start](./README.md#quick-start).

You need [Node.js 22+](https://nodejs.org), [pnpm](https://pnpm.io/installation), a [Supabase](https://supabase.com) account and a [Stripe](https://stripe.com) account.

## 1. Get the code

```bash
git clone https://github.com/TeemuSo/saas-template-for-ai-lite.git
cd saas-template-for-ai-lite
pnpm install
cp .env.example .env.local
```

## 2. Supabase

1. Create a project in the [Supabase dashboard](https://supabase.com/dashboard).
2. Copy these from the project's API settings to `.env.local`:
   - Project URL → `NEXT_PUBLIC_SUPABASE_URL`
   - anon key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - service role key → `SUPABASE_SERVICE_ROLE_KEY` (secret, never expose it in the browser)
3. Create the tables and access rules:

   ```bash
   npx supabase login
   npx supabase link --project-ref your-project-id
   npx supabase db push
   ```

4. Under **Authentication → URL Configuration**, set the site URL to `http://localhost:3000` and add `http://localhost:3000/**` to the redirect URLs. Password reset, email confirmation and Google sign-in need this.

### Google sign-in (optional)

Enable Google under **Authentication → Providers** and follow the [Supabase guide](https://supabase.com/docs/guides/auth/social-login/auth-google). If you don't want it, remove the Google button from `app/(login)/login.tsx`.

## 3. Stripe

Use test mode until everything works.

1. Create a product with a **one-time** price. Copy the price ID (`price_...`) to `STRIPE_PRICE_ID`.
2. Copy the secret key (`sk_test_...`) to `STRIPE_SECRET_KEY`.
3. Install the [Stripe CLI](https://docs.stripe.com/stripe-cli) and forward webhooks to your computer:

   ```bash
   stripe login
   stripe listen --forward-to localhost:3000/api/stripe/webhook
   ```

4. Copy the signing secret it prints (`whsec_...`) to `STRIPE_WEBHOOK_SECRET`.

The price on the landing page is plain text in `components/hero-section.tsx`. Keep it in step with the Stripe price.

## 4. Try it

With `stripe listen` still running:

```bash
pnpm dev
```

1. Create an account at [localhost:3000/sign-up](http://localhost:3000/sign-up).
2. Open `/app`. You are sent back to the landing page, because you haven't paid.
3. Click **Get access** and pay with card `4242 4242 4242 4242`, any future date and any CVC.
4. You land in `/app`.

## Deploy to Vercel

1. Push your repo to GitHub and import it in [Vercel](https://vercel.com/new).
2. Add every variable from `.env.example`. Set `NEXT_PUBLIC_SITE_URL` to your domain.
3. In Supabase, set the site URL to your domain and add `https://your-domain.com/**` to the redirect URLs.
4. In Stripe, add a webhook endpoint for `https://your-domain.com/api/stripe/webhook` with the event `checkout.session.completed`. Put its signing secret in Vercel.
5. Make a test purchase, then switch to live Stripe keys, a live price and a live webhook.

### Before you launch

- [ ] The free-access migration from `supabase/optional_migrations` is **not** applied to the production database
- [ ] Email confirmation is on in Supabase
- [ ] A custom SMTP provider is set in Supabase (the built-in email sender is for testing)
- [ ] The privacy policy and terms are your own
- [ ] You have made one real purchase and refunded it

## Troubleshooting

**Paid, but no access.** Check that `stripe listen` is running, or in production that the webhook endpoint shows successful deliveries in Stripe. A 400 means the signing secret doesn't match. A 500 is explained in the server logs.

**"Unable to create checkout session".** `STRIPE_SECRET_KEY` or `STRIPE_PRICE_ID` is missing, or they come from different modes (test and live).

**The reset or confirmation link goes to the wrong page.** The redirect URL isn't on the allow list in Supabase. See step 2.4.

**"That sign-in link is invalid or has expired".** Links work once, and must be opened in the browser that requested them.

**Want free access after you have already pushed the migrations?** Copy the file from `supabase/optional_migrations` to `supabase/migrations` and run `npx supabase db push --include-all`. It applies to new accounts only.

**Supabase type errors after a schema change.** Run `pnpm db:types`.
