export const money = (cents) => `$${(cents / 100).toFixed(2)}`;

export const packName = (product, pack) => `${product.name}, ${pack.name.toLowerCase()} of ${pack.packets}`;

export const allPacks = (config) =>
  config.products.flatMap((product) => product.packs.map((pack) => ({ product, pack })));

export const shippingFor = (shipping, subtotal) =>
  shipping.freeOver !== null && subtotal >= shipping.freeOver ? 0 : shipping.flat;

// What still has to be filled in before the site may go live.
export const missingFacts = (config) => {
  const missing = ['siteUrl', 'email'].filter((k) => !config[k]);
  for (const k of ['dispatch', 'returns']) if (!config.shipping[k]) missing.push(`shipping.${k}`);
  for (const p of config.products)
    for (const k of ['cups', 'ingredients', 'allergens', 'caffeine']) if (!p[k]) missing.push(`${p.slug}: ${k}`);
  return missing;
};
