# Authentication

Supabase Auth manages accounts and sessions. The functions in `dal.ts` decide what a request may see.

| File | Purpose |
| --- | --- |
| `dal.ts` | Server-side checks. Use these to protect pages and API routes. |
| `auth-provider.tsx` | `useAuth()` for client components: current user, sign in, sign up, reset, sign out. |
| `validation.ts` | Email and password rules. The password settings are in `lib/config.ts`. |

## Protect a page

```tsx
import { getUserWithAccess } from '@/lib/auth/dal';

export default async function ReportsPage() {
  const { email, dbUser } = await getUserWithAccess();
  return <p>Reports for {email}</p>;
}
```

Use `getUser()` if signing in is enough, or `getOptionalUser()` if the page also works signed out. Results are cached per request, so calling them again is free.

## Protect an API route

```ts
import { NextResponse } from 'next/server';
import { getApiUser } from '@/lib/auth/dal';

export async function GET() {
  try {
    const { userId, dbUser } = await getApiUser();
    if (!dbUser.has_access) {
      return NextResponse.json({ error: 'Payment required' }, { status: 402 });
    }
    return NextResponse.json({ userId });
  } catch (error) {
    if (error instanceof Error && error.message === 'Authentication required') {
      return NextResponse.json({ error: error.message }, { status: 401 });
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
```

## Client components

```tsx
'use client';
import { useAuth } from '@/lib/auth/auth-provider';

export function Greeting() {
  const { user, loading } = useAuth();
  if (loading || !user) return null;
  return <p>Hi {user.email}</p>;
}
```

This is for display. Always repeat the check on the server.

## Password reset

`/forgot-password` emails a link. The link goes through `/auth/callback`, which signs the user in, and ends at `/reset-password`. The callback URL must be on the allow list in Supabase; see [SETUP.md](../../SETUP.md#2-supabase).
