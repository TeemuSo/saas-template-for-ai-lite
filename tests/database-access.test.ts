import { readdirSync, readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { uuid_ossp } from '@electric-sql/pglite/contrib/uuid_ossp';
import { beforeAll, beforeEach, afterAll, describe, expect, it } from 'vitest';

// Runs the real migrations in an in-memory Postgres with the parts of Supabase
// they rely on: the three API roles, auth.users, auth.uid(), and Supabase's
// default of granting the API roles everything on new public tables.
const alice = '00000000-0000-0000-0000-00000000000a';
const bob = '00000000-0000-0000-0000-00000000000b';
const migrations = 'supabase/migrations';

let db: PGlite;

beforeAll(async () => {
  db = new PGlite({ extensions: { uuid_ossp } });
  await db.exec(`
    CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role BYPASSRLS;
    CREATE SCHEMA auth;
    CREATE TABLE auth.users (id uuid PRIMARY KEY);
    CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE
      AS $$ SELECT nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    GRANT USAGE ON SCHEMA public, auth TO anon, authenticated, service_role;
    ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO anon, authenticated, service_role;
    ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO anon, authenticated, service_role;
    ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON FUNCTIONS TO anon, authenticated, service_role;
    INSERT INTO auth.users VALUES ('${alice}'), ('${bob}');
  `);
  for (const file of readdirSync(migrations).filter((name) => name.endsWith('.sql')).sort()) {
    await db.exec(readFileSync(`${migrations}/${file}`, 'utf8'));
  }
}, 60_000);

afterAll(() => db.close());

beforeEach(async () => {
  await db.exec(`RESET ROLE; TRUNCATE public.users CASCADE;
    INSERT INTO public.users (supabase_user_id) VALUES ('${alice}'), ('${bob}');`);
});

async function as(role: 'anon' | 'authenticated' | 'service_role', userId = '') {
  await db.exec(`SELECT set_config('request.jwt.claim.sub', '${userId}', false); SET ROLE ${role};`);
}

describe('database access rules', () => {
  it('does not let a user grant themselves access', async () => {
    await as('authenticated', alice);
    await expect(db.query('UPDATE users SET has_access = true')).rejects.toThrow(/permission denied/);
  });

  it('does not let a user insert a row that already has access', async () => {
    await as('authenticated', alice);
    await expect(
      db.query(`INSERT INTO users (supabase_user_id, has_access) VALUES ('${alice}', true)`)
    ).rejects.toThrow(/permission denied/);
  });

  it('does not let a user record a purchase', async () => {
    await as('authenticated', alice);
    await expect(db.query('INSERT INTO purchases (user_id, amount) VALUES (1, 0)')).rejects.toThrow(
      /permission denied/
    );
  });

  it('shows a user only their own row', async () => {
    await as('authenticated', alice);
    const { rows } = await db.query('SELECT supabase_user_id FROM users');
    expect(rows).toEqual([{ supabase_user_id: alice }]);
  });

  it('creates a profile without access, and only for signed-in users', async () => {
    await db.exec(`DELETE FROM users WHERE supabase_user_id = '${alice}'`);
    await as('authenticated', alice);
    await db.query('SELECT create_user_profile()');
    const { rows } = await db.query('SELECT has_access FROM users');
    expect(rows).toEqual([{ has_access: false }]);

    await db.exec('RESET ROLE');
    await as('anon');
    await expect(db.query('SELECT create_user_profile()')).rejects.toThrow(/permission denied/);
  });

  it('lets the service role grant access', async () => {
    await as('service_role');
    await db.query(`UPDATE users SET has_access = true WHERE supabase_user_id = '${alice}'`);
    const { rows } = await db.query('SELECT supabase_user_id FROM users WHERE has_access');
    expect(rows).toEqual([{ supabase_user_id: alice }]);
  });
});
