import { ReactNode } from 'react';
import { getUserWithAccess } from '@/lib/auth/dal';

/**
 * Default guard for /app/*: requires a signed-in user with paid access.
 *
 * Layouts don't re-run on client-side navigation, so pages that load private
 * data must also call getUserWithAccess(). It is memoized per request, so the
 * second call costs nothing.
 */
export default async function AppLayout({ children }: { children: ReactNode }) {
  await getUserWithAccess();

  return <>{children}</>;
}
