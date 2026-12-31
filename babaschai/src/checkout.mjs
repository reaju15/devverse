import { allPacks, packName, shippingFor } from './lib.mjs';

const STRIPE_VERSION = '2026-12-16.endive';
const MAX_QTY = 20;
const reply = (status, body) => Response.json(body, { status });

// Turns cart lines ({ sku, qty }) into Stripe Checkout parameters. Prices come
// from the config, never from the browser. Returns null for an invalid cart.
export function sessionParams(config, items) {
  if (!Array.isArray(items) || !items.length) return null;
  const packs = new Map(allPacks(config).map((x) => [x.pack.sku, x]));
  if (items.length > packs.size) return null;

  const params = new URLSearchParams({
    mode: 'payment',
    integration_identifier: 'babaschaict_qmzvtkhe',
    success_url: `${config.siteUrl}/thank-you?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${config.siteUrl}/#shop`,
    'shipping_address_collection[allowed_countries][0]': 'US',
  });
  let subtotal = 0;
  const summary = [];
  const seen = new Set();
  for (const [i, item] of items.entries()) {
    const found = packs.get(item?.sku);
    const qty = item?.qty;
    if (!found || !found.product.inStock || seen.has(item.sku)) return null;
    if (!Number.isInteger(qty) || qty < 1 || qty > MAX_QTY) return null;
    seen.add(item.sku);
    summary.push(`${qty} x ${packName(found.product, found.pack)}`);
    subtotal += found.pack.price * qty;
    const line = `line_items[${i}]`;
    params.set(`${line}[quantity]`, qty);
    params.set(`${line}[price_data][currency]`, 'usd');
    params.set(`${line}[price_data][unit_amount]`, found.pack.price);
    params.set(`${line}[price_data][product_data][name]`, packName(found.product, found.pack));
    params.set(`${line}[price_data][product_data][metadata][sku]`, item.sku);
  }
  // Shown beside the payment in the Stripe dashboard, so the owner knows what to pack.
  params.set('payment_intent_data[description]', summary.join('; '));
  const shipping = shippingFor(config.shipping, subtotal);
  const rate = 'shipping_options[0][shipping_rate_data]';
  params.set(`${rate}[type]`, 'fixed_amount');
  params.set(`${rate}[display_name]`, shipping ? 'Standard shipping' : 'Free shipping');
  params.set(`${rate}[fixed_amount][amount]`, shipping);
  params.set(`${rate}[fixed_amount][currency]`, 'usd');
  return params;
}

// A draft may only take test payments, and the finished store only real ones.
export const keyFits = (config, key) =>
  config.draft ? /^[sr]k_test_/.test(key ?? '') : /^[sr]k_live_/.test(key ?? '');

export async function createCheckout(config, key, request, send = fetch) {
  if (config.checkout !== 'stripe' || !keyFits(config, key))
    return reply(503, { error: 'Card payments are not switched on yet.' });

  const body = await request.json().catch(() => null);
  const params = sessionParams(config, body?.items);
  if (!params) return reply(400, { error: 'Something in your cart is no longer available.' });

  try {
    const res = await send('https://api.stripe.com/v1/checkout/sessions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Stripe-Version': STRIPE_VERSION },
      body: params,
    });
    const session = await res.json();
    if (res.ok) return reply(200, { url: session.url });
    console.error('Stripe refused the session:', session.error?.type, session.error?.code, session.error?.param);
  } catch (err) {
    console.error('Stripe request failed:', err.name);
  }
  return reply(502, { error: 'The payment page could not be opened.' });
}
