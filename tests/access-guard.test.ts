import { beforeEach, describe, expect, it, vi } from 'vitest';

const state = vi.hoisted(() => ({ user: null as { id: string } | null, hasAccess: false }));

vi.mock('next/navigation', () => ({
  redirect: (url: string) => {
    throw new Error(`redirect:${url}`);
  },
}));
vi.mock('@/lib/supabase/server', () => ({
  createClient: async () => ({
    auth: { getUser: async () => ({ data: { user: state.user }, error: null }) },
    from: () => ({
      select: () => ({
        eq: () => ({ maybeSingle: async () => ({ data: { has_access: state.hasAccess }, error: null }) }),
      }),
    }),
  }),
}));

import AppLayout from '@/app/app/layout';

beforeEach(() => {
  state.user = null;
  state.hasAccess = false;
});

describe('/app layout guard', () => {
  it('sends signed-out visitors to sign-in', async () => {
    await expect(AppLayout({ children: 'app' })).rejects.toThrow('redirect:/sign-in');
  });

  it('sends users who have not paid to the access page', async () => {
    state.user = { id: 'user-1' };
    await expect(AppLayout({ children: 'app' })).rejects.toThrow('redirect:/?access=required');
  });

  it('lets paying users in', async () => {
    state.user = { id: 'user-1' };
    state.hasAccess = true;
    await expect(AppLayout({ children: 'app' })).resolves.toBeTruthy();
  });
});
