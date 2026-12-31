import { allPacks, money, packName } from './lib.mjs';

export const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const head = (title, text) => `<div class="head"><h2>${title}</h2>${text ? `<p>${text}</p>` : ''}</div>`;
const photo = (name, alt, height = 540) =>
  `<img src="media/${name}.jpg" width="720" height="${height}" alt="${alt}" loading="lazy">`;
const stepPhotos = [['brew', 'Chai at a rolling boil in a glass kettle'], ['pour', 'Chai being poured into a painted copper cup'], ['cup', 'A cup of milky chai, seen from above']];
const stepList = (p) =>
  `<ol class="steps">${p.steps.map(([t, d], i) => `<li>${photo(...stepPhotos[i])}<h3>${esc(t)}</h3><p>${esc(d)}</p></li>`).join('')}</ol>`;
const productUrl = (p, sku) => `${p.slug}.html${sku ? `?pack=${sku}` : ''}`;
const each = (pack) => `${money(Math.round(pack.price / pack.packets))} a packet`;
const packAlt = 'Clear packets of loose chai blend with the Baba&#39;s Chai label';
const ask = (c) => `Not listed yet. ${contact(c)}`;

const shippingText = (s) =>
  `Shipping is ${money(s.flat)} per order within the United States${s.freeOver === null ? '' : `, and free on orders of ${money(s.freeOver)} or more`}.`;

function faqs(c) {
  const p = c.products[0];
  return [
    ['What is a chai packet mix?', 'A loose chai blend, already measured into its own packet. You brew it and strain it, like chai made from scratch, without measuring anything.'],
    ['Is it instant?', 'No. The blend does not dissolve. Brew it in hot water, then strain it before you drink.'],
    ['How many cups does a packet make?', p.cups ? esc(p.cups) : ask(c)],
    ['How do I make it?', p.steps.map(([, d]) => esc(d)).join(' ')],
    ['Can I make iced chai with it?', 'Yes. Brew it strong, strain it and let it cool, then pour it over ice and add cold milk. The <a href="how-to-make-chai.html">chai guide</a> has the full method.'],
    ['What is in it? Does it contain allergens?', p.ingredients ? `${esc(p.ingredients)} ${esc(p.allergens ?? '')}` : ask(c)],
    ['How much is shipping?', `${shippingText(c.shipping)} See <a href="shipping-returns.html">shipping and returns</a>.`],
    ['How do I pay?', c.checkout === 'stripe'
      ? 'By card, on a secure Stripe payment page. We never see your card number.'
      : 'Fill your cart, then send the order to us as an Instagram message. We will confirm it and arrange payment with you there.'],
  ];
}
const faqList = (items) =>
  `<div class="faq">${items.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div>`;

function home(c) {
  const packs = allPacks(c);
  const cheapest = Math.min(...packs.map((x) => x.pack.price));
  return {
    file: 'index.html',
    title: `Chai Packet Mix, Ready to Brew | ${c.brand}`,
    description: `Buy chai packet mix online from ${c.brand}. Loose chai blend measured into packets: brew, strain and pour. Boxes from ${money(cheapest)}, shipped across the US.`,
    body: `
<div class="band sun hero"><div>
  <section>
    <h1>Chai packets, ready to brew</h1>
    <p>Our loose chai blend, already measured. Empty a packet into the kettle, boil, strain and pour.</p>
    <a class="btn" href="#shop">Shop chai packets</a>
    <small>From ${money(cheapest)}${c.shipping.freeOver === null ? '' : `. Free US shipping on orders of ${money(c.shipping.freeOver)} or more.`}</small>
  </section>
  <div class="film">
    <video id="film" src="media/chai.mp4" poster="media/poster.jpg" width="720" height="900" muted loop playsinline preload="metadata" aria-label="Packets of Baba&#39;s Chai, chai boiling in a glass kettle, and a cup being poured"></video>
    <button type="button" id="film-toggle">Play video</button>
  </div>
</div></div>
<section class="band">
  ${head('From packet to cup')}
  ${stepList(c.products[0])}
</section>
<section class="band dark" id="shop">
  ${head('Pick your box', 'The same chai blend in both sizes. The big box costs less per packet.')}
  <div class="packs">${packs.map(({ product, pack }) => `
    <article class="pack">${photo(pack.photo, packAlt)}<div>
      <h3><a href="${productUrl(product, pack.sku)}">${esc(pack.name)}, ${pack.packets} packets</a></h3>
      <p>${esc(pack.note)}</p>
      <p class="price">${money(pack.price)}</p>
      <p>${each(pack)}</p>
      ${product.inStock ? `<button class="btn" type="button" data-add="${pack.sku}">Add to cart</button>` : '<p><strong>Sold out</strong></p>'}
    </div></article>`).join('')}</div>
</section>
<section class="band"><div class="split">
  <div class="head"><h2>Brewed chai, without the measuring</h2>
    <p>Chai from scratch means getting the balance right every time. Each packet holds the whole blend, so every brew starts the same way.</p>
    <p><a href="chai-packets-vs-tea-bags.html">Compare packets, tea bags and instant powder</a></p></div>
  <dl class="places">
    <div><dt>At home</dt><dd>Brew it in a kettle or a pan, as strong as you like it.</dd></div>
    <div><dt>At work</dt><dd>Keep a box by the kettle, with a small strainer.</dd></div>
    <div><dt>Away from home</dt><dd>Flat packets slip into a bag more easily than a tin of tea.</dd></div>
    <div><dt>As a gift</dt><dd>A box is an easy thing to bring to a chai drinker.</dd></div>
  </dl>
</div></section>
<section class="band blush"><div class="split">
  <div class="head"><h2>Questions before you order</h2><p><a href="faq.html">Open the full list on its own page</a></p></div>
  ${faqList(faqs(c).slice(0, 6))}
</div></section>
<section class="band sun"><div class="split" style="align-items:center">
  <h2>See what we are brewing on Instagram</h2>
  <p><a class="btn ink" href="https://www.instagram.com/${c.instagram}/">Follow @${c.instagram}</a></p>
</div></section>`,
  };
}

function productPage(c, p) {
  const fact = (t, v) => `<div><dt>${t}</dt><dd>${v ? esc(v) : ask(c)}</dd></div>`;
  return {
    file: `${p.slug}.html`,
    crumb: p.name,
    title: `Buy ${p.name} in Boxes of ${p.packs.map((x) => x.packets).join(' or ')} | ${c.brand}`,
    description: `${p.description} Boxes from ${money(p.packs[0].price)} and order online from ${c.brand}.`,
    schema: [{
      '@type': 'ProductGroup',
      name: `${c.brand} ${p.name}`,
      description: p.description,
      productGroupID: p.slug,
      brand: { '@type': 'Brand', name: c.brand },
      url: p.slug + '.html',
      variesBy: ['https://schema.org/size'],
      hasVariant: p.packs.map((k) => ({
        '@type': 'Product',
        name: `${c.brand} ${packName(p, k)}`,
        description: p.description,
        sku: k.sku,
        size: `${k.packets} packets`,
        image: 'product.jpg',
        offers: {
          '@type': 'Offer',
          url: productUrl(p, k.sku),
          price: (k.price / 100).toFixed(2),
          priceCurrency: 'USD',
          itemCondition: 'https://schema.org/NewCondition',
          availability: `https://schema.org/${p.inStock ? 'InStock' : 'OutOfStock'}`,
        },
      })),
    }],
    body: `
<div class="band"><div class="product">
  <img src="product.jpg" width="1200" height="1200" alt="Packets of Baba&#39;s Chai around a cup of milky chai">
  <section>
    <h1>${esc(p.name)}</h1>
    <p>${esc(p.description)}</p>
    <div id="pack-price" aria-live="polite">${money(p.packs[0].price)}</div>
    <fieldset id="pack-picker"><legend>Box size</legend>
      ${p.packs.map((k, i) => `<label><input type="radio" name="pack" value="${k.sku}"${i ? '' : ' checked'}>${esc(k.name)}, ${k.packets} packets<span>${each(k)}</span></label>`).join('')}
    </fieldset>
    ${p.inStock ? '<button class="btn" type="button" data-add="">Add to cart</button>' : '<p><strong>Sold out</strong></p>'}
    <p>${shippingText(c.shipping)}</p>
  </section>
</div></div>
<section class="band blush">${head('How to make it')}${stepList(p)}</section>
<section class="band"><div class="split">
  <h2>What is in the packet</h2>
  <dl class="facts">${fact('Cups per packet', p.cups)}${fact('Ingredients', p.ingredients)}${fact('Allergens', p.allergens)}${fact('Caffeine', p.caffeine)}</dl>
</div></section>`,
  };
}

const article = (h1, body, crumb, cta = true) => `
<article class="band"><div class="prose"><nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">Home</a>&nbsp;/ ${crumb}</nav>
<h1>${h1}</h1>${body}${cta ? '<p style="margin-top:20px"><a class="btn" href="index.html#shop">Shop chai packets</a></p>' : ''}</div></article>`;

const iced = {
  ingredients: ['1 packet of chai blend', '1 cup water', 'Ice', '1/2 cup cold milk or a milk alternative', 'Sugar, if you like'],
  steps: [
    'Bring the water to a boil with the chai blend in it, then simmer for about five minutes so it brews strong.',
    'Strain it into a heatproof jug. Stir in sugar now if you want it, while the chai is hot.',
    'Let it cool, then pour it over a glass of ice and top up with the cold milk.',
  ],
};
const list = (tag, items) => `<${tag}>${items.map((x) => `<li>${esc(x)}</li>`).join('')}</${tag}>`;

function chaiGuide(c) {
  const p = c.products[0];
  return {
    file: 'how-to-make-chai.html',
    crumb: 'How to make chai',
    title: `How to Brew Chai From a Packet, Hot or Iced | ${c.brand}`,
    description: 'How to brew loose chai from a packet: hot chai, an iced chai latte and a stovetop pot with milk, with fixes for chai that is weak, bitter or gritty.',
    schema: [{
      '@type': 'Recipe',
      name: 'Iced chai latte from a packet',
      image: 'og.jpg',
      description: 'An iced chai latte brewed from one packet of loose chai blend, with milk and ice.',
      author: { '@type': 'Organization', name: c.brand },
      recipeCategory: 'Drink',
      recipeYield: '1 glass',
      prepTime: 'PT5M',
      cookTime: 'PT10M',
      totalTime: 'PT15M',
      recipeIngredient: iced.ingredients,
      recipeInstructions: iced.steps.map((text) => ({ '@type': 'HowToStep', text })),
    }],
    body: article('How to brew chai from a packet', `
<p>Our packets hold a loose blend, not an instant powder. Give it boiling water and a few minutes, then strain it.</p>
<h2>Hot chai</h2>${list('ol', p.steps.map(([, d]) => d))}
<p>For a stronger cup, let it simmer for longer before you strain it.</p>
<h2>On the stove, with milk</h2><p>Bring the water and the blend to a boil in a pan and simmer for a few minutes. Add milk, bring it back up to a gentle simmer, then strain. Watch the pan once the milk is in, because it boils over quickly.</p>
<h2>Iced chai latte</h2><p>Makes one glass. Allow about 15 minutes, plus cooling.</p>${list('ul', iced.ingredients)}${list('ol', iced.steps)}
<h2>Fixing a cup</h2>
<ul><li><strong>Too weak:</strong> simmer it for longer, or use less water next time.</li>
<li><strong>Too bitter:</strong> strain it sooner, and add milk.</li>
<li><strong>Gritty:</strong> use a finer strainer, or let the cup stand for a minute so the last of the blend settles.</li></ul>`, 'How to make chai'),
  };
}

const compare = (c) => ({
  file: 'chai-packets-vs-tea-bags.html',
  crumb: 'Packets, tea bags or instant',
  title: `Chai Packets vs Tea Bags vs Instant Powder | ${c.brand}`,
  description: 'Loose chai packets, chai tea bags or instant chai powder? Compare time, equipment and control over the cup, and see which one suits you.',
  body: article('Chai packets, tea bags or instant powder?', `
<p>Choose loose chai packets for a full, brewed cup, tea bags when you only have a mug, and instant powder when you have no time at all.</p>
<div class="wide"><table><thead><tr><th></th><th>Loose packets</th><th>Tea bags</th><th>Instant powder</th></tr></thead><tbody>
<tr><th scope="row">Time</th><td>About 10 minutes</td><td>About 5 minutes</td><td>About 1 minute</td></tr>
<tr><th scope="row">You need</th><td>A kettle or pan, and a strainer</td><td>A mug</td><td>A mug and a spoon</td></tr>
<tr><th scope="row">Cup</th><td>Full and brewed</td><td>Lighter</td><td>Often sweet and creamy</td></tr>
<tr><th scope="row">You control</th><td>Strength, milk, sugar</td><td>Strength, milk, sugar</td><td>Amount of water</td></tr></tbody></table></div>
<h2>What does chai mean?</h2><p>Chai is the word for tea in Hindi, Urdu and many other languages. The spiced, milky drink that English speakers call chai is masala chai: black tea simmered with milk, sugar and spices such as cardamom and ginger.</p>
<h2>Why loose chai tastes fuller</h2><p>Loose tea has room to move in boiling water, and you can simmer it for as long as you like. A bag holds the tea in a small space, so the cup is usually lighter.</p>
<h2>What the packet does for you</h2><p>Making chai loose usually means keeping the ingredients and measuring them each time. In a packet the blend is already measured, so you only add water and heat.</p>
<p>Ready to brew? Read <a href="how-to-make-chai.html">how to brew chai from a packet</a>.</p>`, 'Packets, tea bags or instant'),
});

const faqPage = (c) => ({
  file: 'faq.html',
  crumb: 'Questions',
  title: `Chai Packet Questions: Making, Shipping, Paying | ${c.brand}`,
  description: `Answers about ${c.brand} chai packet mix: how to brew it hot or iced, what is in it, what shipping costs and how to pay.`,
  body: article('Questions about our chai packets', faqs(c).map(([q, a]) => `<h2>${q}</h2><p>${a}</p>`).join(''), 'Questions'),
});

const contact = (c) =>
  `Message <a href="https://www.instagram.com/${c.instagram}/">@${c.instagram}</a> on Instagram${c.email ? ` or email <a href="mailto:${c.email}">${esc(c.email)}</a>` : ''}.`;

const shippingPage = (c) => ({
  file: 'shipping-returns.html',
  crumb: 'Shipping and returns',
  title: `Shipping and Returns | ${c.brand}`,
  description: `What ${c.brand} charges for US shipping, when orders leave and what to do if something arrives wrong.`,
  body: article('Shipping and returns', `
<h2>Cost</h2><p>${shippingText(c.shipping)}</p>
<h2>Dispatch</h2><p>${c.shipping.dispatch ? `Orders leave us within ${esc(c.shipping.dispatch)}.` : 'We will confirm the dispatch date when we confirm your order.'}</p>
<h2>Returns</h2><p>${c.shipping.returns ? esc(c.shipping.returns) : 'Our returns terms are being finalized. Ask us before you order.'}</p>
<h2>Something wrong with your order?</h2><p>${contact(c)}</p>`, 'Shipping and returns', false),
});

const privacy = (c) => ({
  file: 'privacy.html',
  crumb: 'Privacy',
  title: `Privacy | ${c.brand}`,
  description: `What information ${c.brand} receives when you shop on this website, and what stays in your browser.`,
  body: article('Privacy', `
<h2>Browsing</h2><p>This site sets no advertising or analytics cookies. Your cart is saved in your own browser and is not sent to us until you order.</p>
<h2>Ordering</h2><p>${c.checkout === 'stripe'
    ? 'Payment is handled by Stripe. We receive your name, email, shipping address and what you ordered so that we can send it. We do not receive your card number.'
    : 'You order by sending us an Instagram message. We use what you send us to fulfil the order. Instagram handles the message under its own privacy policy.'}</p>
<h2>Questions</h2><p>${contact(c)}</p>`, 'Privacy', false),
});

const thanks = (c) => ({
  file: 'thank-you.html', page: 'thank-you', noindex: true,
  title: `Thank You | ${c.brand}`,
  description: 'Order received.',
  body: `<div class="band sun"><div class="prose"><h1>Thank you for your order</h1><p>Your payment confirmation shows what you bought. Questions? ${contact(c)}</p><p><a class="btn" href="how-to-make-chai.html">Learn how to brew it</a></p></div></div>`,
});
const notFound = (c) => ({
  file: '404.html', noindex: true, base: true,
  title: `Page Not Found | ${c.brand}`,
  description: 'This page does not exist.',
  body: '<div class="band sun"><div class="prose"><h1>We cannot find that page</h1><p>It may have moved. The chai has not.</p><p><a class="btn" href="index.html#shop">Shop chai packets</a></p></div></div>',
});

export const pages = (c) => [
  home(c), ...c.products.map((p) => productPage(c, p)), chaiGuide(c), compare(c),
  faqPage(c), shippingPage(c), privacy(c), thanks(c), notFound(c),
];

// Hosts serve about.html at /about, so every address we print leaves out .html.
const clean = (path) => path.replace(/^index\.html/, '').replace(/\.html(?=$|[?#])/, '');
const cleanLinks = (html) =>
  html.replace(/href="([\w-]+\.html[^"]*)"/g, (_, href) => `href="${clean(href).replace(/^(?=#|$)/, './')}"`);

export function layout(c, page) {
  const base = c.siteUrl ?? 'https://example.com'; // placeholder only while drafting
  const abs = (path) => `${base}/${clean(path)}`;
  const absolute = (v, k) =>
    Array.isArray(v) ? v.map((x) => absolute(x, k))
      : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([key, x]) => [key, absolute(x, key)]))
        : ['url', 'image', 'logo', 'item'].includes(k) && !/^https?:/.test(v) ? abs(v) : v;

  const graph = [];
  if (page.file === 'index.html') graph.push(
    { '@type': 'Organization', name: c.brand, url: 'index.html', logo: 'logo.png', sameAs: [`https://www.instagram.com/${c.instagram}/`], ...(c.email && { email: c.email }) },
    { '@type': 'WebSite', name: c.brand, url: 'index.html' });
  if (page.crumb) graph.push({
    '@type': 'BreadcrumbList',
    itemListElement: [['Home', 'index.html'], [page.crumb, page.file]].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })),
  });
  graph.push(...(page.schema ?? []));

  const json = (v) => JSON.stringify(v).replace(/</g, '\\u003c');
  const shop = {
    brand: c.brand, checkout: c.checkout, flat: c.shipping.flat, freeOver: c.shipping.freeOver,
    packs: allPacks(c).filter((x) => x.product.inStock).map(({ product, pack }) => ({ sku: pack.sku, name: packName(product, pack), price: pack.price })),
  };
  const link = (file, text) => `<a href="${file}"${file === page.file ? ' aria-current="page"' : ''}>${text}</a>`;
  const item = (file, text) => `<li>${link(file, text)}</li>`;
  const hidden = c.draft || page.noindex;

  return cleanLinks(`<!doctype html>
<html lang="en-US">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
${page.base && c.siteUrl ? `<base href="${c.siteUrl}/">\n` : ''}<title>${esc(page.title)}</title>
<meta name="description" content="${esc(page.description)}">
${hidden ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${abs(page.file)}">
<meta name="robots" content="max-image-preview:large">`}
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(c.brand)}">
<meta property="og:title" content="${esc(page.title)}">
<meta property="og:description" content="${esc(page.description)}">
<meta property="og:url" content="${abs(page.file)}">
<meta property="og:image" content="${abs('og.jpg')}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#ffffff">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="preload" href="fonts/baloo-2.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="styles.css">
${graph.length ? `<script type="application/ld+json">${json({ '@context': 'https://schema.org', '@graph': absolute(graph) })}</script>` : ''}
</head>
<body data-page="${page.page ?? ''}">
<a class="skip" href="#main">Skip to content</a>
${c.draft ? `<div class="notice"><p>Preview site. Brewing directions are still being confirmed.${c.checkout === 'stripe' ? ' Card payments are in test mode, so orders placed here will not ship.' : ''}</p></div>` : ''}
<header>
  <a class="logo" href="index.html"><img src="logo.png" width="849" height="452" alt="${esc(c.brand)}"></a>
  <nav aria-label="Main">${link('index.html#shop', 'Shop')}${link('how-to-make-chai.html', 'Make chai')}${link('faq.html', 'Questions')}</nav>
  <button class="btn ink" type="button" id="cart-open">Cart (<span id="cart-count">0</span>)</button>
</header>
<main id="main">${page.body}</main>
<footer>
  <div><a class="logo" href="index.html">${esc(c.brand)}</a><p>Loose chai blend in packets, ready to brew.</p><p>${contact(c)}</p></div>
  <ul>${c.products.map((p) => item(`${p.slug}.html`, esc(p.name))).join('')}${item('how-to-make-chai.html', 'How to make chai')}${item('chai-packets-vs-tea-bags.html', 'Packets or tea bags')}</ul>
  <ul>${item('faq.html', 'Questions')}${item('shipping-returns.html', 'Shipping and returns')}${item('privacy.html', 'Privacy')}</ul>
</footer>
<dialog id="cart" aria-labelledby="cart-title"><div>
  <div class="row"><h2 id="cart-title">Your cart</h2><button type="button" id="cart-close" aria-label="Close cart">×</button></div>
  <p id="cart-empty">Your cart is empty. Add a pack of chai to get started.</p>
  <ul id="cart-lines"></ul>
  <div id="cart-foot">
    <strong id="cart-gap"></strong>
    <div class="row"><span>Subtotal</span><span id="cart-subtotal"></span></div>
    <div class="row"><span>US shipping</span><span id="cart-shipping"></span></div>
    <div class="row total"><span>Total</span><span id="cart-total"></span></div>
    <button class="btn" type="button" id="cart-checkout">${c.checkout === 'stripe' ? 'Pay by card' : 'Order by Instagram message'}</button>
    <div id="order-box" hidden><label for="order-text">Your order</label><textarea id="order-text" rows="5" readonly></textarea>
      <a class="btn ink" href="https://ig.me/m/${c.instagram}" target="_blank" rel="noopener">Open Instagram</a></div>
    <p id="cart-status" role="status"></p>
  </div>
</div></dialog>
<script type="application/json" id="shop-data">${json(shop)}</script>
<script type="module" src="cart.js"></script>
</body>
</html>
`);
}
