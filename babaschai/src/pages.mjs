import { hero, packetFan, step } from './art.mjs';
import { allPacks, money, packName } from './lib.mjs';

export const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const head = (title, text) => `<div class="head"><h2>${title}</h2>${text ? `<p>${text}</p>` : ''}</div>`;
const stepList = (p) =>
  `<ol class="steps">${p.steps.map(([t, d], i) => `<li>${step[i % 3]}<h3>${esc(t)}</h3><p>${esc(d)}</p></li>`).join('')}</ol>`;
const productUrl = (p, sku) => `${p.slug}.html${sku ? `?pack=${sku}` : ''}`;
const perCup = (pack) => `${money(Math.round(pack.price / pack.packets))} a cup`;
const ask = (c) => `Not listed yet. Message us on <a href="https://www.instagram.com/${c.instagram}/">Instagram</a> before you order.`;

const shippingText = (s) =>
  `Shipping is ${money(s.flat)} per order within the United States${s.freeOver === null ? '' : `, and free on orders of ${money(s.freeOver)} or more`}.`;

function faqs(c) {
  const p = c.products[0];
  return [
    ['What is a chai packet mix?', 'A single serving of chai sealed in its own packet. Each packet makes one cup, so there is nothing to measure or strain.'],
    ['How do I make it?', p.steps.map(([, d]) => esc(d)).join(' ')],
    ['Can I make iced chai with it?', 'Yes. Dissolve the packet in a small amount of hot water first, then pour it over ice and top up with cold milk or water. The mix will not dissolve well in cold liquid. The <a href="how-to-make-chai.html">chai guide</a> has the full method.'],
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
    title: `Chai Packet Mix, Single-Serve Chai | ${c.brand}`,
    description: `Buy single-serve chai packet mix online from ${c.brand}. Tear, pour and stir for a hot cup of chai at home, at work or on the road. Ships across the US.`,
    body: `
<div class="band sun hero"><div>
  <section>
    <h1>Chai packet mix for a hot cup anywhere</h1>
    <p>One packet makes one cup. Keep a few in the kitchen, your desk drawer or your bag.</p>
    <a class="btn" href="#shop">Shop chai packets</a>
    <small>From ${money(cheapest)}${c.shipping.freeOver === null ? '' : `. Free US shipping on orders of ${money(c.shipping.freeOver)} or more.`}</small>
  </section>
  ${hero('A chai packet being poured into a glass of milky chai')}
</div></div>
<section class="band">
  ${head('Three steps to a cup')}
  ${stepList(c.products[0])}
</section>
<section class="band dark" id="shop">
  ${head('Pick your box', 'The same chai mix in both sizes. The big box costs less per cup.')}
  <div class="packs">${packs.map(({ product, pack }) => `
    <article class="pack">${packetFan(pack.packets)}<div>
      <h3><a href="${productUrl(product, pack.sku)}">${esc(pack.name)}, ${pack.packets} packets</a></h3>
      <p>${esc(pack.note)}</p>
      <p class="price">${money(pack.price)}</p>
      <p>${perCup(pack)}</p>
      ${product.inStock ? `<button class="btn" type="button" data-add="${pack.sku}">Add to cart</button>` : '<p><strong>Sold out</strong></p>'}
    </div></article>`).join('')}</div>
</section>
<section class="band"><div class="split">
  <div class="head"><h2>Where a packet beats a pot</h2>
    <p>Chai simmered on the stove needs a pan, a strainer and a quarter of an hour. A packet needs a mug and something hot.</p>
    <p><a href="chai-packets-vs-tea-bags.html">Compare packets, tea bags and loose leaf</a></p></div>
  <dl class="places">
    <div><dt>At work</dt><dd>The office kettle is all the equipment you need.</dd></div>
    <div><dt>In a dorm room</dt><dd>No stove, no pan to wash.</dd></div>
    <div><dt>On the road</dt><dd>Sealed packets travel flat and need nothing but hot water.</dd></div>
    <div><dt>When guests come</dt><dd>Everyone gets a fresh cup, made to their own strength.</dd></div>
  </dl>
</div></section>
<section class="band blush"><div class="split">
  <div class="head"><h2>Questions before you order</h2><p><a href="faq.html">Open the full list on its own page</a></p></div>
  ${faqList(faqs(c).slice(0, 4))}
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
        image: 'product.png',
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
  ${packetFan(12)}
  <section>
    <h1>${esc(p.name)}</h1>
    <p>${esc(p.description)}</p>
    <div id="pack-price" aria-live="polite">${money(p.packs[0].price)}</div>
    <fieldset id="pack-picker"><legend>Box size</legend>
      ${p.packs.map((k, i) => `<label><input type="radio" name="pack" value="${k.sku}"${i ? '' : ' checked'}>${esc(k.name)}, ${k.packets} packets<span>${perCup(k)}</span></label>`).join('')}
    </fieldset>
    ${p.inStock ? '<button class="btn" type="button" data-add="">Add to cart</button>' : '<p><strong>Sold out</strong></p>'}
    <p>${shippingText(c.shipping)}</p>
  </section>
</div></div>
<section class="band blush">${head('How to make it')}${stepList(p)}</section>
<section class="band"><div class="split">
  <h2>What is in the packet</h2>
  <dl class="facts">${fact('Ingredients', p.ingredients)}${fact('Allergens', p.allergens)}${fact('Caffeine', p.caffeine)}</dl>
</div></section>`,
  };
}

const article = (h1, body, crumb, cta = true) => `
<article class="band"><div class="prose"><nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">Home</a>&nbsp;/ ${crumb}</nav>
<h1>${h1}</h1>${body}${cta ? '<p style="margin-top:20px"><a class="btn" href="index.html#shop">Shop chai packets</a></p>' : ''}</div></article>`;

const iced = {
  ingredients: ['1 packet of chai mix', '1/3 cup hot water', '1 cup ice', '2/3 cup cold milk or a milk alternative'],
  steps: [
    'Empty the packet into a sturdy, heatproof glass and stir in the hot water until no powder is left.',
    'Let it stand for two minutes so it melts less of the ice.',
    'Add the ice, pour in the cold milk and stir.',
  ],
};
const list = (tag, items) => `<${tag}>${items.map((x) => `<li>${esc(x)}</li>`).join('')}</${tag}>`;

function chaiGuide(c) {
  const p = c.products[0];
  return {
    file: 'how-to-make-chai.html',
    crumb: 'How to make chai',
    title: `How to Make Chai From a Packet, Hot or Iced | ${c.brand}`,
    description: 'How to make chai from a packet: a hot mug, an iced chai latte and a pot for guests, with fixes for chai that is too weak, too sweet or lumpy.',
    schema: [{
      '@type': 'Recipe',
      name: 'Iced chai latte from a packet',
      image: 'og.png',
      description: 'An iced chai latte made with one packet of chai mix, milk and ice.',
      author: { '@type': 'Organization', name: c.brand },
      recipeCategory: 'Drink',
      recipeYield: '1 glass',
      prepTime: 'PT5M',
      totalTime: 'PT5M',
      recipeIngredient: iced.ingredients,
      recipeInstructions: iced.steps.map((text) => ({ '@type': 'HowToStep', text })),
    }],
    body: article('How to make chai from a packet', `
<p>Most packet chai goes wrong in one of two ways: too much liquid, or liquid that is not hot enough. Get those right and the rest is taste.</p>
<h2>Hot chai</h2>${list('ol', p.steps.map(([, d]) => d))}
<p>Start with a smaller mug than you think you need. You can always add more liquid, but you cannot take it out.</p>
<h2>Iced chai latte</h2><p>Makes one glass in about five minutes.</p>${list('ul', iced.ingredients)}${list('ol', iced.steps)}
<h2>A pot for guests</h2><p>Use one packet per person. Warm the milk or water in a pan until it steams, take it off the heat, then whisk in the packets together. Whisking off the heat keeps milk from catching on the bottom.</p>
<h2>Fixing a cup</h2>
<ul><li><strong>Too weak:</strong> use less liquid next time, or add half of another packet.</li>
<li><strong>Too sweet:</strong> add more hot water or milk, or stir the mix into plain brewed black tea.</li>
<li><strong>Lumpy:</strong> stir the powder into a paste with a spoonful of hot water before you add the rest.</li>
<li><strong>Not creamy enough:</strong> use hot milk instead of water.</li></ul>`, 'How to make chai'),
  };
}

const compare = (c) => ({
  file: 'chai-packets-vs-tea-bags.html',
  crumb: 'Packets, tea bags or loose leaf',
  title: `Chai Packets vs Tea Bags vs Loose Leaf | ${c.brand}`,
  description: 'Chai packet mix, chai tea bags or loose leaf masala chai? Compare time, equipment and control over the cup, and see which one suits you.',
  body: article('Chai packets, tea bags or loose leaf?', `
<p>Choose packets for speed, tea bags for a lighter cup, and loose leaf when you have time to stand at the stove. All three are chai, and plenty of kitchens keep more than one.</p>
<div class="wide"><table><thead><tr><th></th><th>Packet mix</th><th>Tea bags</th><th>Loose leaf</th></tr></thead><tbody>
<tr><th scope="row">Time</th><td>About 2 minutes</td><td>About 5 minutes</td><td>10 to 15 minutes</td></tr>
<tr><th scope="row">You need</th><td>A mug and a spoon</td><td>A mug</td><td>A pan and a strainer</td></tr>
<tr><th scope="row">Cup</th><td>Full, no steeping</td><td>Lighter</td><td>Strongest</td></tr>
<tr><th scope="row">You control</th><td>Strength</td><td>Strength, milk, sugar</td><td>Everything</td></tr></tbody></table></div>
<h2>What does chai mean?</h2><p>Chai is the word for tea in Hindi, Urdu and many other languages. The spiced, milky drink that English speakers call chai is masala chai: black tea simmered with milk, sugar and spices such as cardamom and ginger.</p>
<h2>When packets make sense</h2><p>Packets win when you are away from a stove, making a single cup, or short of time. The trade is control, because the balance of tea and sweetness is set for you.</p>
<h2>When to brew from loose leaf</h2><p>If you like to change the spices, or you are making chai for a full table, simmering it yourself is worth the washing up.</p>
<p>Going with packets? Read <a href="how-to-make-chai.html">how to make chai from a packet</a>.</p>`, 'Packets, tea bags or loose leaf'),
});

const faqPage = (c) => ({
  file: 'faq.html',
  crumb: 'Questions',
  title: `Chai Packet Questions: Making, Shipping, Paying | ${c.brand}`,
  description: `Answers about ${c.brand} chai packet mix: how to make it hot or iced, what is in it, what shipping costs and how to pay.`,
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
  body: `<div class="band sun"><div class="prose"><h1>Thank you for your order</h1><p>Your payment confirmation shows what you bought. Questions? ${contact(c)}</p><p><a class="btn" href="how-to-make-chai.html">Learn how to make it</a></p></div></div>`,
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
<meta property="og:image" content="${abs('og.png')}">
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
${c.draft ? `<div class="notice"><p>Preview site. The packet artwork and directions are samples.${c.checkout === 'stripe' ? ' Card payments are in test mode, so orders placed here will not ship.' : ''}</p></div>` : ''}
<header>
  <a class="logo" href="index.html"><img src="logo.png" width="849" height="452" alt="${esc(c.brand)}"></a>
  <nav aria-label="Main">${link('index.html#shop', 'Shop')}${link('how-to-make-chai.html', 'Make chai')}${link('faq.html', 'Questions')}</nav>
  <button class="btn ink" type="button" id="cart-open">Cart (<span id="cart-count">0</span>)</button>
</header>
<main id="main">${page.body}</main>
<footer>
  <div><a class="logo" href="index.html">${esc(c.brand)}</a><p>Single-serve chai packets, ordered online.</p><p>${contact(c)}</p></div>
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
