// Every business fact on the site lives here. Pages, structured data and the
// Stripe checkout all read this file, so prices can never disagree.
//
// Going live: confirm every line marked CONFIRM, fill in the nulls, then set
// draft to false. The build refuses to go live while something is missing.

export default {
  // true: pages carry a preview notice and are hidden from search engines.
  draft: true,

  brand: "Baba's Chai",
  siteUrl: 'https://babaschaict.com', // no trailing slash
  email: 'babaschaict@gmail.com',
  instagram: 'babaschaict',

  // 'instagram': the cart copies the order and opens a DM. No setup needed.
  // 'stripe': card payments. Needs STRIPE_SECRET_KEY in Cloudflare Pages.
  checkout: 'stripe',

  // Amounts are in US cents.
  shipping: {
    flat: 800,
    freeOver: 4000, // this amount or more; null for no free shipping
    dispatch: 'a few days',
    returns: "Food items can't be returned. If your order arrives damaged or wrong, contact us within 7 days for a replacement or refund.",
  },

  products: [
    {
      slug: 'chai-packet-mix',
      name: 'Chai packet mix',
      description:
        'Loose chai blend, already measured into individual packets. Brew a packet in a kettle or pan, strain it into your cup and add milk if you like.',
      steps: [ // CONFIRM against the client's directions: water, time, milk
        ['Brew', 'Empty a packet into a kettle or pan of water and bring it to a boil.'],
        ['Strain', 'Pour the chai through a strainer into your cup.'],
        ['Enjoy', 'Add milk and sugar if you like, and drink it hot.'],
      ],
      cups: null, // cups one packet makes, e.g. 'One packet makes 2 cups.'
      ingredients: null, // exactly as printed on the label
      allergens: null, // exactly as printed on the label
      caffeine: null, // e.g. 'Contains caffeine from black tea.'
      inStock: true,
      packs: [
        { sku: 'chai-6', name: 'Small box', packets: 6, price: 800, photo: 'small-box', note: 'A good size to try first' },
        { sku: 'chai-12', name: 'Big box', packets: 12, price: 1000, photo: 'big-box', note: 'Twice the chai for $2 more' },
      ],
    },
  ],
};
