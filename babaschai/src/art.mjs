// Illustrations, drawn as inline SVG.
const petals = (cx, cy, r, n, size, fill) =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    return `<circle cx="${(cx + r * Math.cos(a)).toFixed(1)}" cy="${(cy + r * Math.sin(a)).toFixed(1)}" r="${size}" fill="${fill}"/>`;
  }).join('');

// A 120 x 170 packet with its origin at the top left.
const packetShape = `
  <path d="M0 8 5 0l5 8 5-8 5 8 5-8 5 8 5-8 5 8 5-8 5 8 5-8 5 8 5-8 5 8 5-8 5 8 5-8 5 8 5-8 5 8 5-8 5 8 5-8 5 8V170H0Z" fill="#2f4a8a"/>
  <path d="M92 8h28v162H78c14-50 18-104 14-162Z" fill="#213668"/>
  <path d="M0 20h120" stroke="#a9bdec" stroke-width="2"/>
  <path d="M0 160h120" stroke="#a9bdec" stroke-width="2"/>
  ${petals(60, 88, 40, 16, 8, '#f0b35f')}
  <circle cx="60" cy="88" r="38" fill="#fff"/>
  <path d="M42 74h36l-5 34H47Z" fill="#c9763a"/>
  <path d="M42 74h36l-1 7H43Z" fill="#f0c08e"/>
  <path d="M52 68c-4-6 4-8 0-14M66 68c-4-6 4-8 0-14" fill="none" stroke="#1b2a52" stroke-width="3" stroke-linecap="round"/>
  <rect x="30" y="138" width="60" height="7" rx="3.5" fill="#fff"/>`;

// A fan of packets; more of them for bigger packs.
export const packetFan = (count) => {
  const n = Math.min(7, Math.max(2, Math.round(count / 6) + 1));
  const items = Array.from({ length: n }, (_, i) => {
    const t = i - (n - 1) / 2;
    return `<g transform="translate(${190 + t * 36} ${48 + Math.abs(t) * 7}) rotate(${t * 7} 0 170) translate(-60 0)">${packetShape}</g>`;
  });
  return `<svg viewBox="-30 0 440 260" aria-hidden="true"><ellipse cx="190" cy="228" rx="${70 + n * 20}" ry="10" fill="#1b2a52" opacity=".16"/>${items.join('')}</svg>`;
};

export const step = [
  `<svg viewBox="0 0 160 150" aria-hidden="true"><g transform="translate(40 14) rotate(-8 60 85) scale(.75)">${packetShape}</g></svg>`,
  `<svg viewBox="0 0 160 150" aria-hidden="true"><path d="M14 40h62l14-14 16 6-22 28-6 38a8 8 0 0 1-8 7H26a8 8 0 0 1-8-7Z" fill="#4766ad"/><path d="M24 40c0-26 42-26 42 0" fill="none" stroke="#1b2a52" stroke-width="7"/><path d="M104 32c10 6 14 18 14 34" fill="none" stroke="#c9763a" stroke-width="8" stroke-linecap="round"/><path d="M118 78v16" stroke="#c9763a" stroke-width="5"/><path d="M90 88h56l-8 52h-40Z" fill="#c9763a"/><path d="M90 88h56l-1 8H91Z" fill="#f3cb9e"/><path d="M98 64h40c0 22-40 22-40 0Z" fill="#a9bdec"/><path d="M94 64h64" stroke="#1b2a52" stroke-width="5" stroke-linecap="round"/></svg>`,
  `<svg viewBox="0 0 160 150" aria-hidden="true"><path d="M44 54h72l-10 84H54Z" fill="#c9763a"/><path d="M44 54h72l-2 13H46Z" fill="#f3cb9e"/><path d="M84 60 112 10" stroke="#1b2a52" stroke-width="8" stroke-linecap="round"/><path d="M56 40c-8-12 8-16 0-30M76 36c-8-12 8-16 0-28" fill="none" stroke="#8fbf6b" stroke-width="5" stroke-linecap="round"/></svg>`,
];

export const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#2f4a8a"/><path d="M16 22h32l-5 32H21Z" fill="#c9763a"/><path d="M16 22h32l-1 7H17Z" fill="#ffe0bd"/><path d="M26 17c-4-5 4-7 0-12M38 17c-4-5 4-7 0-12" stroke="#f0b35f" stroke-width="4" fill="none" stroke-linecap="round"/></svg>`;
