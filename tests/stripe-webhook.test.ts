import Stripe from 'stripe';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const queries = vi.hoisted(() => ({
  grantUserAccess: vi.fn(),
  createPurchase: vi.fn(),
  updateUserStripeCustomerId: vi.fn(),
  getUsersByStripeCustomerId: vi.fn(),
}));
const requestHeaders = vi.hoisted(() => ({ current: new Headers() }));

vi.mock('@/lib/db/queries', () => queries);
vi.mock('next/headers', () => ({ headers: async () => requestHeaders.current }));

import { POST } from '@/app/api/stripe/webhook/route';

const secret = 'whsec_test';
const stripe = new Stripe('sk_test_unused');

function send(session: object, signingSecret: string | null = secret) {
  const payload = JSON.stringify({
    id: 'evt_1',
    object: 'event',
    type: 'checkout.session.completed',
    data: { object: session },
  });
  requestHeaders.current = new Headers();
  if (signingSecret) {
    requestHeaders.current.set(
      'stripe-signature',
      stripe.webhooks.generateTestHeaderString({ payload, secret: signingSecret })
    );
  }
  const request = new Request('http://localhost/api/stripe/webhook', { method: 'POST', body: payload });
  return POST(request as unknown as Parameters<typeof POST>[0]);
}

const paid = {
  id: 'cs_1',
  payment_status: 'paid',
  client_reference_id: 'user-1',
  customer: 'cus_1',
  payment_intent: 'pi_1',
  amount_total: 4900,
  currency: 'usd',
};

beforeEach(() => {
  vi.resetAllMocks();
  vi.spyOn(console, 'log').mockImplementation(() => {});
  vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.stubEnv('STRIPE_SECRET_KEY', 'sk_test_unused');
  vi.stubEnv('STRIPE_WEBHOOK_SECRET', secret);
});

describe('Stripe webhook', () => {
  it('grants access and records the purchase when checkout is paid', async () => {
    expect((await send(paid)).status).toBe(200);
    expect(queries.grantUserAccess).toHaveBeenCalledWith('user-1');
    expect(queries.createPurchase).toHaveBeenCalledWith(
      expect.objectContaining({ supabaseUserId: 'user-1', stripeSessionId: 'cs_1', amount: 4900 })
    );
  });

  it('does not grant access when checkout is unpaid', async () => {
    expect((await send({ ...paid, payment_status: 'unpaid' })).status).toBe(200);
    expect(queries.grantUserAccess).not.toHaveBeenCalled();
  });

  it.each([
    ['signed with the wrong secret', 'whsec_wrong'],
    ['unsigned', null],
  ])('rejects events that are %s', async (_, signingSecret) => {
    expect((await send(paid, signingSecret)).status).toBe(400);
    expect(queries.grantUserAccess).not.toHaveBeenCalled();
  });

  it('refuses to run without a webhook secret', async () => {
    vi.stubEnv('STRIPE_WEBHOOK_SECRET', '');
    expect((await send(paid)).status).toBe(500);
    expect(queries.grantUserAccess).not.toHaveBeenCalled();
  });

  it('returns 500 so Stripe retries when the database fails', async () => {
    queries.grantUserAccess.mockRejectedValue(new Error('database down'));
    expect((await send(paid)).status).toBe(500);
  });
});
