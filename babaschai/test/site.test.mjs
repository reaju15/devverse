import assert from 'node:assert/strict';
import { mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import test from 'node:test';
import { build } from '../build.mjs';
import { createCheckout, sessionParams } from '../src/checkout.mjs';

const live = {
  draft: false, brand: 'Test Chai', siteUrl: 'https://shop.test', email: 'hi@shop.test', instagram: 'test', checkout: 'stripe',
  shipping: { flat: 500, freeOver: 3500, dispatch: '2 days', returns: 'Ask us.' },
  products: [{
    slug: 'mix', name: 'Mix', description: 'A mix.', steps: [['Tear', 'Tear it.'], ['Pour', 'Pour it.'], ['Stir', 'Stir it.']],
    cups: 'Two.', ingredients: 'Tea', allergens: 'None', caffeine: 'Yes', inStock: true,
    packs: [{ sku: 'a', name: 'Small', packets: 10, price: 1000, photo: 'big-box', note: '' }, { sku: 'b', name: 'Big', packets: 40, price: 4000, photo: 'big-box', note: '' }],
  }],
};

test('checkout takes prices from the config and adds shipping', () => {
  const p = sessionParams(live, [{ sku: 'a', qty: 2, price: 1 }]);
  assert.equal(p.get('line_items[0][price_data][unit_amount]'), '1000');
  assert.equal(p.get('shipping_options[0][shipping_rate_data][fixed_amount][amount]'), '500');
});
test('checkout gives free shipping at the threshold', () => {
  const p = sessionParams(live, [{ sku: 'b', qty: 1 }]);
  assert.equal(p.get('shipping_options[0][shipping_rate_data][fixed_amount][amount]'), '0');
});
test('checkout rejects bad carts', () => {
  for (const items of [undefined, [], [null], [{ sku: 'x', qty: 1 }], [{ sku: 'a', qty: 0 }], [{ sku: 'a', qty: 1.5 }],
    [{ sku: 'a', qty: 21 }], [{ sku: 'a', qty: 1 }, { sku: 'a', qty: 1 }]])
    assert.equal(sessionParams(live, items), null);
  const soldOut = { ...live, products: [{ ...live.products[0], inStock: false }] };
  assert.equal(sessionParams(soldOut, [{ sku: 'a', qty: 1 }]), null);
});
const post = (config, key, body, send) =>
  createCheckout(config, key, new Request('https://shop.test/api/checkout', { method: 'POST', body: JSON.stringify(body) }), send);
const cart = { items: [{ sku: 'a', qty: 1 }] };

test('checkout only runs with a key that matches the site state', async () => {
  const never = () => assert.fail('Stripe must not be called');
  assert.equal((await post(live, undefined, cart, never)).status, 503);
  assert.equal((await post(live, 'rk_test_x', cart, never)).status, 503);
  assert.equal((await post({ ...live, draft: true }, 'rk_live_x', cart, never)).status, 503);
  assert.equal((await post({ ...live, checkout: 'instagram' }, 'rk_live_x', cart, never)).status, 503);
  assert.equal((await post(live, 'rk_live_x', null, never)).status, 400);
});
test('checkout returns the Stripe page and hides Stripe errors', async () => {
  let sent;
  const ok = await post(live, 'rk_live_x', cart, async (url, init) => { sent = init; return Response.json({ url: 'https://checkout.stripe.com/x' }); });
  assert.deepEqual(await ok.json(), { url: 'https://checkout.stripe.com/x' });
  assert.equal(sent.headers['Stripe-Version'], '2026-12-16.endive');
  assert.equal(sent.body.get('payment_intent_data[description]'), '1 x Mix, small of 10');
  const bad = await post(live, 'rk_live_x', cart, async () => Response.json({ error: { message: 'secret detail' } }, { status: 401 }));
  assert.equal(bad.status, 502);
  assert.doesNotMatch(await bad.text(), /secret/);
});
test('a live build is refused while facts are missing', async () => {
  await assert.rejects(build({ ...live, email: null }, new URL('file:///nowhere/')), /email/);
});
test('pages have unique metadata, valid JSON-LD, working links and the right indexing', async (t) => {
  const dir = await mkdtemp(join(tmpdir(), 'chai-'));
  t.after(() => rm(dir, { recursive: true }));
  for (const draft of [false, true]) {
    await build({ ...live, draft }, pathToFileURL(dir + '/'));
    const files = await readdir(dir);
    const sitemap = draft ? '' : await readFile(join(dir, 'sitemap.xml'), 'utf8');
    const titles = new Set(), descriptions = new Set();
    const html = files.filter((f) => f.endsWith('.html'));
    for (const f of html) {
      const text = await readFile(join(dir, f), 'utf8');
      const description = text.match(/name="description" content="([^"]*)"/)[1];
      titles.add(text.match(/<title>(.*?)<\/title>/)[1]);
      descriptions.add(description);
      assert.ok(description.length <= 170, `${f}: description is ${description.length} characters`);
      assert.equal(text.match(/<h1/g).length, 1, f);
      for (const [, json] of text.matchAll(/<script type="application\/(?:ld\+)?json"[^>]*>(.*?)<\/script>/g)) JSON.parse(json);
      const noindex = draft || ['404.html', 'thank-you.html'].includes(f);
      assert.equal(text.includes('content="noindex"'), noindex, f);
      if (!draft) assert.equal(sitemap.includes(`https://shop.test/${f === 'index.html' ? '' : f.replace('.html', '')}<`), !noindex, f);
      for (const [, href] of text.matchAll(/(?:href|src)="([^"]+)"/g)) {
        if (/^(https?:|mailto:|#)/.test(href)) continue;
        const path = href.split(/[?#]/)[0].split('/')[0];
        assert.ok(path === '.' || files.includes(path) || files.includes(`${path}.html`), `${f} links to ${href}`);
        assert.ok(!path.endsWith('.html'), `${f} should use a clean link, not ${href}`);
      }
    }
    assert.equal(titles.size, html.length);
    assert.equal(descriptions.size, html.length);
  }
});
