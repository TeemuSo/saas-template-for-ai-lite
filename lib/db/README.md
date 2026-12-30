# Database

Postgres on Supabase. The schema and access rules are SQL files in `supabase/migrations/`.

## Tables

- **`users`**: one row per account. `has_access` says whether they have paid, and `stripe_customer_id` links them to Stripe.
- **`purchases`**: one row per completed checkout. `amount` is in the currency's smallest unit, such as cents.

Signed-in users can read their own rows and write nothing. Only the server writes, using the service role.

## Two ways to query

**As the user**, for anything a user sees. Row level security filters the rows. Put these functions in `lib/auth/dal.ts`:

```ts
export const getProjects = cache(async () => {
  await verifySession();
  const supabase = await createClient();
  const { data, error } = await supabase.from('projects').select('*');
  if (error) throw error;
  return data;
});
```

**As the system**, for webhooks and admin jobs. This bypasses every access rule. Put these functions in `lib/db/queries.ts`:

```ts
const supabase = createServiceClient();
await supabase.from('users').update({ has_access: true }).eq('supabase_user_id', userId);
```

## Add a table

1. Create a migration with `npx supabase migration new add_projects`.
2. Write the table and its rules together:

   ```sql
   CREATE TABLE projects (
     id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
     owner_id UUID NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
     name TEXT NOT NULL,
     created_at TIMESTAMPTZ NOT NULL DEFAULT now()
   );

   ALTER TABLE projects ENABLE ROW LEVEL SECURITY;

   CREATE POLICY "Owners manage their projects" ON projects
     FOR ALL TO authenticated
     USING (owner_id = auth.uid())
     WITH CHECK (owner_id = auth.uid());

   GRANT SELECT, INSERT, UPDATE, DELETE ON projects TO authenticated;
   ```

3. Add a case to `tests/database-access.test.ts` showing that one user can't read another's rows, then run `pnpm test`.
4. Apply it with `npx supabase db push`, then run `pnpm db:types`.
