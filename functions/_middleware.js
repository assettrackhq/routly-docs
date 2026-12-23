// Cloudflare Pages: copy to functions/_middleware.js. Runs before every static file and adds the Markdown twins
// (negotiate.mjs). Assets under /_astro/ pass through untouched.

import { serveWithMarkdown } from '../scripts/ai/negotiate.mjs'

export async function onRequest(context) {
  const url = new URL(context.request.url)
  if (url.pathname.startsWith('/_astro/')) return context.next()
  return serveWithMarkdown(context.request, (r) => context.env.ASSETS.fetch(r))
}
