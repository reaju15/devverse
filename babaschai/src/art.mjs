// Illustrations, drawn as inline SVG. Replace with product photography when available.
const petals = (cx, cy, r, n, size, fill) =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    return `<circle cx="${(cx + r * Math.cos(a)).toFixed(1)}" cy="${(cy + r * Math.sin(a)).toFixed(1)}" r="${size}" fill="${fill}"/>`;
  }).join('');

// A 120 x 170 packet with its origin at the top left.
const packetShape = `
  <path d="M0 8 5 0l5 8 5-8 5 8 5-8 5 8 5-8 5 8 5-8 5 8 5-8 5 8 5-8 5 8 5-8 5 8 5-8 5 8 5-8 5 8 5-8 5 8 5-8 5 8V170H0Z" fill="#d4145a"/>
  <path d="M92 8h28v162H78c14-50 18-104 14-162Z" fill="#a80d49"/>
  <path d="M0 20h120" stroke="#ff7fa8" stroke-width="2"/>
  <path d="M0 160h120" stroke="#ff7fa8" stroke-width="2"/>
  ${petals(60, 88, 40, 16, 8, '#ffb800')}
  <circle cx="60" cy="88" r="38" fill="#fff"/>
  <path d="M42 74h36l-5 34H47Z" fill="#c9763a"/>
  <path d="M42 74h36l-1 7H43Z" fill="#f0c08e"/>
  <path d="M52 68c-4-6 4-8 0-14M66 68c-4-6 4-8 0-14" fill="none" stroke="#3a0d2e" stroke-width="3" stroke-linecap="round"/>
  <rect x="30" y="138" width="60" height="7" rx="3.5" fill="#fff"/>`;

export const packet = () => `<svg viewBox="0 0 120 170" aria-hidden="true">${packetShape}</svg>`;

// A fan of packets; more of them for bigger packs.
export const packetFan = (count) => {
  const n = Math.min(7, Math.max(2, Math.round(count / 10) + 1));
  const items = Array.from({ length: n }, (_, i) => {
    const t = i - (n - 1) / 2;
    return `<g transform="translate(${190 + t * 36} ${48 + Math.abs(t) * 7}) rotate(${t * 7} 0 170) translate(-60 0)">${packetShape}</g>`;
  });
  return `<svg viewBox="-30 0 440 260" aria-hidden="true"><ellipse cx="190" cy="228" rx="${70 + n * 20}" ry="10" fill="#3a0d2e" opacity=".16"/>${items.join('')}</svg>`;
};

const glass = `
  <path d="M190 290h220l-34 262a16 16 0 0 1-16 14H240a16 16 0 0 1-16-14Z" fill="#fff" opacity=".5"/>
  <path d="M197 340h206l-27 206a12 12 0 0 1-12 10H236a12 12 0 0 1-12-10Z" fill="url(#chai)"/>
  <path d="M350 340h53l-27 206a12 12 0 0 1-12 10h-36c14-60 22-140 22-216Z" fill="#8f4a1e" opacity=".5"/>
  <ellipse cx="300" cy="340" rx="103" ry="17" fill="#f3cb9e"/>
  <ellipse cx="292" cy="338" rx="66" ry="8" fill="#dda069"/>
  <path d="M232 372l19 170M266 376l9 170M300 378v170M334 376l-9 170" stroke="#fff" stroke-width="5" opacity=".28" stroke-linecap="round"/>
  <path d="M212 312l25 210" stroke="#fff" stroke-width="9" opacity=".75" stroke-linecap="round"/>
  <ellipse cx="300" cy="290" rx="110" ry="19" fill="none" stroke="#fff" stroke-width="7"/>`;

export const hero = (label) => `<svg viewBox="0 -30 640 670" role="img" aria-label="${label}">
  <defs>
    <linearGradient id="chai" x2="0" y2="1"><stop stop-color="#d88c4e"/><stop offset="1" stop-color="#b5642c"/></linearGradient>
  </defs>
  ${petals(320, 320, 282, 36, 26, '#d4145a')}
  <circle cx="320" cy="320" r="280" fill="#0f8a8a"/>
  ${petals(320, 320, 246, 48, 6, '#ffb800')}
  <path d="M95 486a280 280 0 0 0 450 0Z" fill="#3a0d2e"/>
  <path d="M95 486h450l-12 16H107Z" fill="#6b1f55"/>
  <g transform="translate(20 0)">
    <ellipse cx="322" cy="566" rx="130" ry="13" fill="#1d0416" opacity=".7"/>
    ${glass}
    <path d="M296 196c-3 40-9 90-22 142h52c-10-52-12-100-10-142Z" fill="#c9763a"/>
    <path d="M306 200c-1 44-4 92-10 136h16c-3-46-3-94-1-136Z" fill="#e7a86d"/>
    <g fill="#e7a86d"><circle cx="262" cy="282" r="5"/><circle cx="342" cy="262" r="4"/><circle cx="336" cy="308" r="5"/><circle cx="270" cy="236" r="4"/></g>
  </g>
  <g transform="translate(322 212) rotate(132) scale(1.55) translate(-60 0)">${packetShape}</g>
</svg>`;

export const step = [
  `<svg viewBox="0 0 160 150" aria-hidden="true"><g transform="translate(40 14) rotate(-8 60 85) scale(.75)">${packetShape}</g></svg>`,
  `<svg viewBox="0 0 160 150" aria-hidden="true"><path d="M14 40h62l14-14 16 6-22 28-6 38a8 8 0 0 1-8 7H26a8 8 0 0 1-8-7Z" fill="#0f8a8a"/><path d="M24 40c0-26 42-26 42 0" fill="none" stroke="#3a0d2e" stroke-width="7"/><path d="M104 34c12 10 14 34 14 62" fill="none" stroke="#7fd0e6" stroke-width="9" stroke-linecap="round"/><path d="M90 88h56l-8 52h-40Z" fill="#c9763a"/><path d="M90 88h56l-1 8H91Z" fill="#f3cb9e"/></svg>`,
  `<svg viewBox="0 0 160 150" aria-hidden="true"><path d="M44 54h72l-10 84H54Z" fill="#c9763a"/><path d="M44 54h72l-2 13H46Z" fill="#f3cb9e"/><path d="M84 60 112 10" stroke="#3a0d2e" stroke-width="8" stroke-linecap="round"/><path d="M56 40c-8-12 8-16 0-30M76 36c-8-12 8-16 0-28" fill="none" stroke="#0f8a8a" stroke-width="5" stroke-linecap="round"/></svg>`,
];

export const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#d4145a"/><path d="M16 22h32l-5 32H21Z" fill="#c9763a"/><path d="M16 22h32l-1 7H17Z" fill="#ffe0bd"/><path d="M26 17c-4-5 4-7 0-12M38 17c-4-5 4-7 0-12" stroke="#ffb800" stroke-width="4" fill="none" stroke-linecap="round"/></svg>`;
