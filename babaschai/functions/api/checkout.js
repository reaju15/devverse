// Cloudflare Pages Function: POST /api/checkout
import site from '../../site.config.mjs';
import { createCheckout } from '../../src/checkout.mjs';

export const onRequestPost = ({ request, env }) => createCheckout(site, env.STRIPE_SECRET_KEY, request);
