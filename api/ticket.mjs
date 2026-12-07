const CHECKOUT_LINKS = new Map([
  ['https://buy.stripe.com/4gM00c04H1At66T8LAcwg05', 'Single'],
  ['https://buy.stripe.com/4gM8wI4kX1AtfHtaTIcwg06', 'Double'],
]);

function json(data, status = 200) {
  return Response.json(data, {
    status,
    headers: {
      'Cache-Control': 'no-store, private',
      'Referrer-Policy': 'no-referrer',
    },
  });
}

async function stripeGet(path, key) {
  const response = await fetch(`https://api.stripe.com/v1/${path}`, {
    headers: { Authorization: `Bearer ${key}` },
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) throw new Error(`Stripe API status ${response.status}`);
  return response.json();
}

export function GET(request) {
  return verifyTicket(request);
}

export async function verifyTicket(request) {
  const sessionId = new URL(request.url).searchParams.get('session_id');
  if (!sessionId || !/^cs_(?:live|test)_[A-Za-z0-9]{10,}$/.test(sessionId)) {
    return json({ error: 'A valid checkout session is required.' }, 400);
  }

  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return json({ error: 'Ticket verification is not configured yet.' }, 503);

  try {
    const session = await stripeGet(`checkout/sessions/${encodeURIComponent(sessionId)}`, key);
    if (session.status !== 'complete' || session.payment_status !== 'paid' ||
        session.mode !== 'payment' || session.livemode !== true ||
        typeof session.payment_link !== 'string') {
      return json({ error: 'No completed payment was found for this ticket.' }, 403);
    }

    const paymentLink = await stripeGet(`payment_links/${encodeURIComponent(session.payment_link)}`, key);
    const ticketType = CHECKOUT_LINKS.get(paymentLink.url);
    if (!ticketType) return json({ error: 'This payment is not for a Desi Events ticket.' }, 403);

    return json({
      ticketType,
      holder: session.customer_details?.name?.trim() || 'Guest',
      reference: session.id,
      event: 'Desi Paris Christmas Event',
      date: '20 December 2026',
      time: '7:00 PM onwards',
      venue: 'Shalimar Restaurant, 7–11 Allée Gabriel Zirnhelt, 93110 Rosny-sous-Bois',
    });
  } catch (error) {
    console.error('Ticket verification failed:', error.message);
    return json({ error: 'We could not verify this payment right now. Please try again later.' }, 502);
  }
}
