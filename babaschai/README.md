# Baba's Chai online store

A static, search-friendly store for chai packet mix. A small Node script writes
the pages; there are no dependencies to install.

```bash
npm run preview   # build and serve locally
npm test          # checkout rules, links, metadata, structured data
```

## Going live

1. Open `site.config.mjs`. Check every line marked `CONFIRM` and fill in each `null`.
   Copy ingredients and allergens exactly from the label.
2. `src/product.jpg` and `src/media/boxes.jpg` are crops of the client's product photo, and
   `src/media/chai.mp4` is their video. After changing `product.jpg`, run `src/make-images.cjs`.
3. Set `draft: false`. This removes the preview notice, allows indexing and writes
   the sitemap. The build stops if a required fact is still missing.
4. Host it on Cloudflare Pages: connect this repository, then set the root directory to
   `babaschai`, the build command to `node build.mjs` and the output directory to `dist`.
   Add the domain used in `siteUrl` under Custom domains.
5. Add the domain to Google Search Console and submit `/sitemap.xml`.

## Taking payment

- `checkout: 'instagram'` (default): the cart copies the order for the customer to
  paste into a direct message. No account is needed.
- `checkout: 'stripe'`: Stripe's hosted payment page, opened by `functions/api/checkout.js`.

To switch on Stripe:

1. In Stripe, create a secret key whose only permission is Checkout Sessions: Write.
   Use a sandbox key (`rk_test_`) first.
2. In Cloudflare Pages, add it as an encrypted secret named `STRIPE_SECRET_KEY`.
   Never put a key in this repository.
3. Set `checkout: 'stripe'` and push. A new deployment is needed to pick up the key.

A draft site accepts only test keys, and a live site accepts only live keys, so the
key must be swapped when `draft` becomes `false`.

Prices come from `site.config.mjs` on the server, never from the browser. Orders are
packed from the Payments list in the Stripe dashboard: ship only payments marked
Succeeded. Anything automatic after payment, such as sending an email or counting
stock, needs a Stripe webhook, which this site does not have. Sales tax is not
calculated; check whether you must collect it before going live.
