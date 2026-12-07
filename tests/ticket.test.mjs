import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { GET } from '../api/ticket.mjs';

const originalFetch = globalThis.fetch;
const originalKey = process.env.STRIPE_SECRET_KEY;
const request = new Request('https://desiparis.com/api/ticket?session_id=cs_live_1234567890abcdef');

afterEach(() => {
  globalThis.fetch = originalFetch;
  if (originalKey === undefined) delete process.env.STRIPE_SECRET_KEY;
  else process.env.STRIPE_SECRET_KEY = originalKey;
});

function mockStripe({ status = 'complete', paymentStatus = 'paid', linkUrl = 'https://buy.stripe.com/4gM00c04H1At66T8LAcwg05' } = {}) {
  process.env.STRIPE_SECRET_KEY = 'sk_test_placeholder';
  globalThis.fetch = async url => {
    if (url.includes('/checkout/sessions/')) {
      return Response.json({
        id: 'cs_live_1234567890abcdef', status, payment_status: paymentStatus,
        mode: 'payment', livemode: true, payment_link: 'plink_abc',
        customer_details: { name: 'A. Guest' },
      });
    }
    if (url.includes('/payment_links/')) return Response.json({ url: linkUrl });
    throw new Error(`Unexpected Stripe request: ${url}`);
  };
}

test('rejects missing checkout session before calling Stripe', async () => {
  const response = await GET(new Request('https://desiparis.com/api/ticket'));
  assert.equal(response.status, 400);
});

test('does not issue a ticket until Stripe verification is configured', async () => {
  delete process.env.STRIPE_SECRET_KEY;
  const response = await GET(request);
  assert.equal(response.status, 503);
});

test('issues a Single ticket only for a paid matching Payment Link', async () => {
  mockStripe();
  const response = await GET(request);
  const ticket = await response.json();
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('cache-control'), 'no-store, private');
  assert.equal(ticket.ticketType, 'Single');
  assert.equal(ticket.date, '20 December 2026');
  assert.equal(ticket.time, '7:00 PM onwards');
  assert.equal(ticket.holder, 'A. Guest');
  assert.match(ticket.venue, /Rosny-sous-Bois/);
});

test('issues a Double ticket for the second Payment Link', async () => {
  mockStripe({ linkUrl: 'https://buy.stripe.com/4gM8wI4kX1AtfHtaTIcwg06' });
  const response = await GET(request);
  assert.equal((await response.json()).ticketType, 'Double');
});

test('rejects unpaid and unrelated sessions', async () => {
  mockStripe({ paymentStatus: 'unpaid' });
  assert.equal((await GET(request)).status, 403);
  mockStripe({ linkUrl: 'https://buy.stripe.com/another-link' });
  assert.equal((await GET(request)).status, 403);
});
