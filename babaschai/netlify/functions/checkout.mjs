import site from '../../site.config.mjs';
import { allPacks, packName, shippingFor } from '../../src/lib.mjs';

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
    success_url: `${config.siteUrl}/thank-you.html?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${config.siteUrl}/index.html#shop`,
    'shipping_address_collection[allowed_countries][0]': 'US',
  });
  let subtotal = 0;
  const seen = new Set();
  for (const [i, item] of items.entries()) {
    const found = packs.get(item?.sku);
    const qty = item?.qty;
    if (!found || !found.product.inStock || seen.has(item.sku)) return null;
    if (!Number.isInteger(qty) || qty < 1 || qty > MAX_QTY) return null;
    seen.add(item.sku);
    subtotal += found.pack.price * qty;
    const line = `line_items[${i}]`;
    params.set(`${line}[quantity]`, qty);
    params.set(`${line}[price_data][currency]`, 'usd');
    params.set(`${line}[price_data][unit_amount]`, found.pack.price);
    params.set(`${line}[price_data][product_data][name]`, packName(found.product, found.pack));
    params.set(`${line}[price_data][product_data][metadata][sku]`, item.sku);
  }
  const shipping = shippingFor(config.shipping, subtotal);
  const rate = 'shipping_options[0][shipping_rate_data]';
  params.set(`${rate}[type]`, 'fixed_amount');
  params.set(`${rate}[display_name]`, shipping ? 'Standard shipping' : 'Free shipping');
  params.set(`${rate}[fixed_amount][amount]`, shipping);
  params.set(`${rate}[fixed_amount][currency]`, 'usd');
  return params;
}

export default async function handler(request) {
  if (request.method !== 'POST') return reply(405, { error: 'Use POST.' });
  const key = process.env.STRIPE_SECRET_KEY;
  if (site.draft || site.checkout !== 'stripe' || !key)
    return reply(503, { error: 'Card payments are not switched on yet.' });

  const body = await request.json().catch(() => null);
  const params = sessionParams(site, body?.items);
  if (!params) return reply(400, { error: 'Something in your cart is no longer available.' });

  try {
    const res = await fetch('https://api.stripe.com/v1/checkout/sessions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}` },
      body: params,
    });
    const session = await res.json();
    if (res.ok) return reply(200, { url: session.url });
    console.error('Stripe refused the session:', session.error?.message);
  } catch (err) {
    console.error('Stripe request failed:', err);
  }
  return reply(502, { error: 'The payment page could not be opened.' });
}

export const config = { path: '/api/checkout' };
