// node --test: the Cloudflare Pages middleware (functions/_middleware.js) in front of a fake static-assets store.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { onRequest } from '../../functions/_middleware.js'
import { markdownResponse } from './negotiate.mjs'

const site = 'https://docs.routly.app'

/** A Pages-style context: context.env.ASSETS.fetch for static files, context.next() for pass-through. */
function pagesContext(path, accept, store) {
  const url = `${site}${path}`
  const request = new Request(url, { headers: accept === undefined ? {} : { accept } })
  let assetCalls = 0
  let nextCalls = 0
  const context = {
    request,
    env: {
      ASSETS: {
        fetch: async (assetRequest) => {
          assetCalls++
          const hit = store[new URL(assetRequest.url).pathname]
          return hit ? hit.clone() : new Response('not found', { status: 404, headers: { 'content-type': 'text/html' } })
        },
      },
    },
    next: async () => {
      nextCalls++
      return new Response('asset', { headers: { 'content-type': 'text/javascript' } })
    },
  }
  return { context, calls: () => ({ assetCalls, nextCalls }) }
}

const html = (body) => new Response(body, { headers: { 'content-type': 'text/html; charset=utf-8' } })
const store = {
  '/some-page/': html('<html><body>A page</body></html>'),
  '/some-page/index.md': new Response('# Some page\n'),
}

test('GET /some-page/index.md serves the Markdown twin with its page as canonical and noindex', async () => {
  const { context } = pagesContext('/some-page/index.md', undefined, store)
  const response = await onRequest(context)
  assert.equal(await response.text(), '# Some page\n')
  assert.equal(response.headers.get('content-type'), 'text/markdown; charset=utf-8')
  assert.equal(response.headers.get('link'), `<${site}/some-page/>; rel="canonical"`)
  assert.equal(response.headers.get('x-robots-tag'), 'noindex')
  assert.equal(response.headers.get('vary'), 'Accept')
})

test('GET /some-page/ with Accept: text/markdown serves the twin at the page URL', async () => {
  const { context } = pagesContext('/some-page/', 'text/markdown, text/html;q=0.9', store)
  const response = await onRequest(context)
  assert.equal(await response.text(), '# Some page\n')
  assert.equal(response.headers.get('content-type'), 'text/markdown; charset=utf-8')
  assert.equal(response.headers.get('link'), `<${site}/some-page/>; rel="canonical"`)
  assert.equal(response.headers.get('x-robots-tag'), 'noindex')
  assert.equal(response.headers.get('vary'), 'Accept')
})

test('a browser Accept: text/html gets HTML that names the Markdown twin', async () => {
  const { context } = pagesContext('/some-page/', 'text/html', store)
  const response = await onRequest(context)
  assert.equal(await response.text(), '<html><body>A page</body></html>')
  assert.equal(response.headers.get('content-type'), 'text/html; charset=utf-8')
  assert.equal(response.headers.get('link'), `<${site}/some-page/index.md>; rel="alternate"; type="text/markdown"`)
  assert.equal(response.headers.get('vary'), 'Accept')
})

test('a wildcard Accept: */* also gets HTML with the alternate link', async () => {
  const { context } = pagesContext('/some-page/', '*/*', store)
  const response = await onRequest(context)
  assert.equal(response.headers.get('content-type'), 'text/html; charset=utf-8')
  assert.equal(response.headers.get('link'), `<${site}/some-page/index.md>; rel="alternate"; type="text/markdown"`)
})

test('/_astro/ assets pass through untouched and are not fetched from ASSETS', async () => {
  const { context, calls } = pagesContext('/_astro/app.js', 'text/markdown', store)
  const response = await onRequest(context)
  assert.equal(await response.text(), 'asset')
  assert.equal(response.headers.get('content-type'), 'text/javascript')
  assert.equal(response.headers.get('link'), null)
  assert.equal(response.headers.get('vary'), null)
  assert.equal(response.headers.get('x-robots-tag'), null)
  assert.deepEqual(calls(), { assetCalls: 0, nextCalls: 1 })
})

test('a missing page keeps its 404 response and adds no Link header', async () => {
  const { context } = pagesContext('/missing/', 'text/html', store)
  const response = await onRequest(context)
  assert.equal(response.status, 404)
  assert.equal(response.headers.get('link'), null)
  assert.equal(response.headers.get('vary'), null)
})

test('a missing twin URL keeps its 404 response and no canonical', async () => {
  const { context } = pagesContext('/missing/index.md', undefined, store)
  const response = await onRequest(context)
  assert.equal(response.status, 404)
  assert.equal(response.headers.get('link'), null)
  assert.equal(response.headers.get('x-robots-tag'), null)
})

test('markdownResponse builds the headers around a twin directly', async () => {
  const response = markdownResponse(new Response('# Twin\n'), '/some-page/', new URL(`${site}/some-page/`))
  assert.equal(await response.text(), '# Twin\n')
  assert.equal(response.headers.get('content-type'), 'text/markdown; charset=utf-8')
  assert.equal(response.headers.get('link'), `<${site}/some-page/>; rel="canonical"`)
  assert.equal(response.headers.get('x-robots-tag'), 'noindex')
  assert.equal(response.headers.get('vary'), 'Accept')
})
