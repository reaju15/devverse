// Cart, pack picker and checkout. The cart stays in this browser's localStorage.
const data = JSON.parse(document.getElementById('shop-data').textContent);
const packs = new Map(data.packs.map((p) => [p.sku, p]));
const KEY = 'babas-chai-cart';
const MAX_QTY = 20;
const $ = (id) => document.getElementById(id);
const money = (cents) => `$${(cents / 100).toFixed(2)}`;

let memory = {};
function load() {
  let saved = memory;
  try { saved = JSON.parse(localStorage.getItem(KEY)) ?? {}; } catch { /* storage blocked */ }
  // Drop packs that are no longer sold, and any bad quantities.
  return Object.fromEntries(Object.entries(saved).filter(
    ([sku, qty]) => packs.has(sku) && Number.isInteger(qty) && qty > 0 && qty <= MAX_QTY));
}
function save(cart) {
  memory = cart;
  try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch { /* storage blocked */ }
  render();
}
function setQty(sku, qty) {
  const cart = load();
  if (qty < 1) delete cart[sku];
  else cart[sku] = Math.min(qty, MAX_QTY);
  save(cart);
}
function totals(cart) {
  const subtotal = Object.entries(cart).reduce((sum, [sku, qty]) => sum + packs.get(sku).price * qty, 0);
  const free = data.freeOver !== null && subtotal >= data.freeOver;
  return { subtotal, shipping: subtotal && !free ? data.flat : 0 };
}

function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}
function qtyButton(sku, change, text, label, qty) {
  const b = el('button', { type: 'button', textContent: text, disabled: qty + change > MAX_QTY });
  b.setAttribute('aria-label', label);
  b.dataset.key = `${sku}${change}`;
  b.onclick = () => {
    setQty(sku, qty + change);
    // The list was redrawn, so put keyboard focus back where it was.
    (document.querySelector(`[data-key="${sku}${change}"]:enabled`) ?? $('cart-close')).focus();
  };
  return b;
}
function render() {
  const cart = load();
  const lines = Object.entries(cart);
  const { subtotal, shipping } = totals(cart);
  $('cart-count').textContent = lines.reduce((n, [, qty]) => n + qty, 0);
  $('cart-lines').replaceChildren(...lines.map(([sku, qty]) => {
    const p = packs.get(sku);
    return el('li', {},
      el('span', { textContent: p.name }),
      el('strong', { textContent: money(p.price * qty) }),
      el('div', { className: 'qty' },
        qtyButton(sku, -1, '−', `One fewer: ${p.name}`, qty),
        el('span', { textContent: qty }),
        qtyButton(sku, 1, '+', `One more: ${p.name}`, qty)));
  }));
  $('cart-empty').hidden = lines.length > 0;
  $('cart-foot').hidden = lines.length === 0;
  $('order-box').hidden = true; // an earlier order summary is now out of date
  $('cart-status').textContent = '';
  $('cart-subtotal').textContent = money(subtotal);
  $('cart-shipping').textContent = shipping ? money(shipping) : 'Free';
  $('cart-total').textContent = money(subtotal + shipping);
  const gap = data.freeOver === null ? 0 : data.freeOver - subtotal;
  $('cart-gap').textContent = gap > 0 ? `${money(gap)} more for free shipping` : '';
}

const drawer = $('cart');
function openCart() {
  $('cart-status').textContent = '';
  if (!drawer.open) drawer.showModal();
}
$('cart-open').onclick = openCart;
$('cart-close').onclick = () => drawer.close();
drawer.addEventListener('click', (e) => { if (e.target === drawer) drawer.close(); });

document.addEventListener('click', (e) => {
  const button = e.target.closest('[data-add]');
  if (!button) return;
  const sku = button.dataset.add || document.querySelector('input[name=pack]:checked').value;
  setQty(sku, (load()[sku] ?? 0) + 1);
  openCart();
});

function orderText() {
  const cart = load();
  const { subtotal, shipping } = totals(cart);
  return [
    `Hi ${data.brand}, I would like to order:`,
    ...Object.entries(cart).map(([sku, qty]) => `${qty} x ${packs.get(sku).name}`),
    `Total with shipping: ${money(subtotal + shipping)}`,
  ].join('\n');
}
async function orderByMessage() {
  const text = orderText();
  $('order-text').value = text;
  $('order-box').hidden = false;
  let copied = true;
  try { await navigator.clipboard.writeText(text); } catch { copied = false; }
  $('cart-status').textContent = copied
    ? 'Order copied. Open Instagram and paste it into a message.'
    : 'Copy the order above, then paste it into an Instagram message.';
}
async function payByCard() {
  const button = $('cart-checkout');
  button.disabled = true;
  $('cart-status').textContent = 'Opening the payment page…';
  try {
    const items = Object.entries(load()).map(([sku, qty]) => ({ sku, qty }));
    const res = await fetch('/api/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items }),
    });
    const body = await res.json();
    if (!res.ok) throw new Error(body.error);
    location.href = body.url;
  } catch {
    await orderByMessage();
    $('cart-status').textContent = 'The payment page could not be opened. Try again, or send this order to us on Instagram.';
  }
  button.disabled = false;
}
$('cart-checkout').onclick = () => (data.checkout === 'stripe' ? payByCard() : orderByMessage());

// Product page: preselect the pack named in the URL and keep the price in step.
const picker = $('pack-picker');
if (picker) {
  const wanted = new URLSearchParams(location.search).get('pack');
  const input = [...picker.querySelectorAll('input')].find((i) => i.value === wanted);
  if (input) input.checked = true;
  const show = () => {
    $('pack-price').textContent = money(packs.get(picker.querySelector('input:checked').value).price);
  };
  picker.addEventListener('change', show);
  show();
}

// The film plays by itself unless the visitor prefers less motion, and can always be stopped.
const film = $('film');
if (film) {
  const toggle = $('film-toggle');
  const label = () => { toggle.textContent = film.paused ? 'Play video' : 'Pause video'; };
  film.addEventListener('play', label);
  film.addEventListener('pause', label);
  toggle.onclick = () => { if (film.paused) film.play().catch(label); else film.pause(); };
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) film.play().catch(label);
}

// Stripe sends paid customers here; anyone else opening the page keeps their cart.
if (document.body.dataset.page === 'thank-you' && new URLSearchParams(location.search).has('session_id')) save({});

window.addEventListener('storage', render);
// A page restored by the back button may show an old cart.
window.addEventListener('pageshow', render);
render();
