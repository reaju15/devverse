// Every business fact on the site lives here. Pages, structured data and the
// Stripe checkout all read this file, so prices can never disagree.
//
// Going live: confirm every line marked CONFIRM, fill in the nulls, then set
// draft to false. The build refuses to go live while something is missing.

export default {
  // true: pages carry a preview notice and are hidden from search engines.
  draft: true,

  brand: "Baba's Chai CT", // CONFIRM (inferred from the Instagram handle)
  siteUrl: null, // e.g. 'https://www.example.com', no trailing slash
  email: null, // customer-facing address
  instagram: 'babaschaict',

  // 'instagram': the cart copies the order and opens a DM. No setup needed.
  // 'stripe': card payments. Needs STRIPE_SECRET_KEY in Netlify.
  checkout: 'instagram',

  // Amounts are in US cents.
  shipping: {
    flat: 500, // CONFIRM
    freeOver: 3500, // CONFIRM (null for no free shipping)
    dispatch: null, // e.g. '2 business days'
    returns: null, // one or two sentences
  },

  products: [
    {
      slug: 'chai-packet-mix',
      name: 'Chai packet mix',
      description:
        'Single-serve chai mix in individual packets. Tear one open, stir it into a hot mug and drink.', // CONFIRM
      steps: [ // CONFIRM against the directions on the packet
        ['Tear', 'Open one packet and tip it into your mug.'],
        ['Pour', 'Add hot water or hot milk, whichever you like.'],
        ['Stir', 'Stir until the mix has dissolved, then drink it hot.'],
      ],
      ingredients: null, // exactly as printed on the label
      allergens: null, // exactly as printed on the label
      caffeine: null, // e.g. 'Contains caffeine from black tea.'
      inStock: true,
      packs: [ // CONFIRM sizes and prices
        { sku: 'chai-10', packets: 10, price: 1299, note: 'Try it out' },
        { sku: 'chai-20', packets: 20, price: 2299, note: 'About a month of weekday cups' },
        { sku: 'chai-40', packets: 40, price: 3999, note: 'For a household or an office' },
      ],
    },
  ],
};
