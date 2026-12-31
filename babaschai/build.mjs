import { cp, mkdir, rm, writeFile } from 'node:fs/promises';
import config from './site.config.mjs';
import { favicon } from './src/art.mjs';
import { missingFacts } from './src/lib.mjs';
import { layout, pages } from './src/pages.mjs';

export async function build(c, out) {
  const missing = missingFacts(c);
  if (!c.draft && missing.length)
    throw new Error(`Cannot go live. Fill these in site.config.mjs first:\n  ${missing.join('\n  ')}`);

  await rm(out, { recursive: true, force: true });
  await mkdir(out, { recursive: true });
  const all = pages(c);
  const write = (name, text) => writeFile(new URL(name, out), text);
  for (const page of all) await write(page.file, layout(c, page));
  await write('favicon.svg', favicon);
  for (const f of ['styles.css', 'cart.js', 'fonts', 'logo.png', 'og.jpg', 'product.jpg', 'media'])
    await cp(new URL(`src/${f}`, import.meta.url), new URL(f, out), { recursive: true });

  await write('_headers', `/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'none'; base-uri 'self'; form-action 'self'
/fonts/*
  Cache-Control: public, max-age=31536000, immutable
`);

  // Draft pages stay crawlable so that search engines can see their noindex tag.
  await write('robots.txt', `User-agent: *\nAllow: /\n${c.draft ? '' : `\nSitemap: ${c.siteUrl}/sitemap.xml\n`}`);
  if (!c.draft) {
    const urls = all.filter((p) => !p.noindex).map((p) => `<url><loc>${c.siteUrl}/${p.file === 'index.html' ? '' : p.file.replace('.html', '')}</loc></url>`);
    await write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`);
  }
  return { count: all.length, missing };
}

if (process.argv[1] === import.meta.filename) {
  const { count, missing } = await build(config, new URL('dist/', import.meta.url));
  console.log(`Built ${count} pages in dist/${config.draft ? ' (draft, hidden from search engines)' : ''}`);
  if (missing.length) console.log(`Still needed before going live:\n  ${missing.join('\n  ')}`);
}
