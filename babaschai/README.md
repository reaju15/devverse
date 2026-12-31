# Baba's Chai CT online store

A static, search-friendly store for chai packet mix. A small Node script writes
the pages; there are no dependencies to install.

```bash
npm run preview   # build and serve locally
npm test          # checkout rules, links, metadata, structured data
```

## Going live

1. Open `site.config.mjs`. Check every line marked `CONFIRM` and fill in each `null`.
   Copy ingredients and allergens exactly from the label.
2. Replace the drawings with product photos: `src/product.png` (used in search
   results), `src/og.png` (link previews) and the `packetFan` and `hero` art in `src/pages.mjs`.
3. Set `draft: false`. This removes the preview notice, allows indexing and writes
   the sitemap. The build stops if a required fact is still missing.
4. Host it on Cloudflare Pages: connect this repository, then set the root directory to
   `babaschai`, the build command to `node build.mjs` and the output directory to `dist`.
   Add the domain used in `siteUrl` under Custom domains.
5. Add the domain to Google Search Console and submit `/sitemap.xml`.

## Taking payment

- `checkout: 'instagram'` (default): the cart copies the order for the customer to
  paste into a direct message. No account is needed.
- `checkout: 'stripe'`: card payments through Stripe Checkout. The payment function is
  written for Netlify and must be ported before it can run on Cloudflare Pages. Set `STRIPE_SECRET_KEY`
  in Netlify's environment variables, never in this repository. Use a test key first.
  Prices are read on the server from `site.config.mjs`. Sales tax is not calculated;
  check whether you must collect it, and turn on Stripe Tax if so.
