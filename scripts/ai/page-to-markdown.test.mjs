// node --test: a built page to its Markdown twin.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { pageToMarkdown } from "./page-to-markdown.mjs"

const page = (main, head = '') =>
  `<!doctype html><html><head><title>Pricing &amp; plans</title><meta name="description" content="What it costs.">${head}</head><body><header>Menu</header><main>${main}</main><footer>Footer</footer></body></html>`

test('the twin is the page’s main text under its title, URL and description', () => {
  const md = pageToMarkdown(page('<h1>Prices</h1><p>From <strong>$29</strong>, see <a href="/faq/?a=1&amp;b=2">the FAQ</a>.</p>'), 'https://floorto3d.com/pricing/')
  assert.equal(md, '---\ntitle: "Pricing & plans"\nurl: https://floorto3d.com/pricing/\ndescription: "What it costs."\n---\n\n# Prices\n\nFrom **$29**, see [the FAQ](https://floorto3d.com/faq/?a=1&b=2).\n')
})

test('pictures, controls, navigation and parts marked to skip are left out', () => {
  const md = pageToMarkdown(page('<nav>Home › Pricing</nav><p>Text<img alt="x" src="/a.webp"><button>Go</button><span data-md="skip">Tap</span><span aria-hidden="true">+</span></p><script>x()</script>'), 'https://floorto3d.com/')
  assert.match(md, /---\n\nText\n$/)
})

test('lists, FAQ questions and cards made links read as Markdown', () => {
  const md = pageToMarkdown(page('<ul><li>One</li><li>Two</li></ul><details><summary>Is it free?</summary><p>No.</p></details><a href="/for/agents/"><h3>Agents</h3><p>Listings.</p></a>'), 'https://floorto3d.com/')
  assert.match(md, /- One\n- Two\n\n### Is it free\?\n\nNo\.\n\n### Agents\n\nListings\.\n\n\[Agents\]\(https:\/\/floorto3d.com\/for\/agents\/\)\n$/)
})

test('pages kept out of search results have no twin', () => {
  assert.equal(pageToMarkdown(page('<h1>Gone</h1>', '<meta name="robots" content="noindex">'), 'https://floorto3d.com/404/'), null)
})

test('a headline split into hidden words reads from its aria-label', () => {
  const md = pageToMarkdown(page('<h1 aria-label="Plans that sell."><span aria-hidden="true">Plans</span> <span aria-hidden="true">that sell.</span></h1>'), 'https://insidewalk.app/')
  assert.match(md, /---\n\n# Plans that sell\.\n$/)
})

test('text before an HTML comment is kept', () => {
  const md = pageToMarkdown(page('<p><b>Library<!-- -->.</b> <!-- -->A finished take.</p>'), 'https://jutsustudio.com/')
  assert.match(md, /---\n\n\*\*Library\.\*\* A finished take\.\n$/)
})

test('a minified page, attributes sorted and unquoted, still gives its description and its noindex', () => {
  const html = '<html><head><title>Plans</title><meta content="What it costs." name=description></head><body><main><h1>Plans</h1></main></body></html>'
  assert.match(pageToMarkdown(html, 'https://floorto3d.com/pricing/'), /description: "What it costs\."/)
  assert.equal(pageToMarkdown(html.replace('<title>', '<meta content="noindex, follow" name=robots><title>'), 'https://floorto3d.com/pricing/'), null)
})

test('links keep their href when a minifier took the quotes off it', () => {
  const md = pageToMarkdown(page('<p><a href=https://cal.com/a/call rel="noopener noreferrer" target=_blank>Book a call</a> or <a class=x href=/pricing/#plans>see plans</a>.</p>'), 'https://floorto3d.com/')
  assert.match(md, /\[Book a call\]\(https:\/\/cal\.com\/a\/call\) or \[see plans\]\(https:\/\/floorto3d\.com\/pricing\/#plans\)\.\n$/)
})

test('buttons that jump within the page keep their words apart', () => {
  assert.match(pageToMarkdown(page('<p><a href="#contact">Let’s talk</a><a href="#products">See products</a></p>'), 'https://floorto3d.com/'), /\n\nLet’s talk See products\n$/)
})

// Built-like code block markup: Expressive Code line wrappers (what Starlight emits at the pinned versions).
const ecLine = (html) => `<div class="ec-line"><div class="code">${html}</div></div>`
const ecCode = (lines) => `<div class="expressive-code"><figure class="frame not-content"><figcaption class="header"></figcaption><pre data-language="json"><code>${lines
  .map((line) => ecLine(line))
  .join('')}</code></pre><div class="copy"><button data-code="x">Copy</button></div></figure></div>`

test('Expressive Code JSON becomes a fenced json block, not one inline code span', () => {
  const lines = [
    '<span>{</span>',
    '<span class="indent">  </span><span>"tool"</span><span>: </span><span>"list_units"</span><span>,</span>',
    '<span class="indent">  </span><span>"arguments"</span><span>: {</span>',
    '<span class="indent">    </span><span>"limit"</span><span>: </span><span>5</span><span>,</span>',
    '<span class="indent">    </span><span>"nextCursor"</span><span>: </span><span>null</span>',
    '<span class="indent">  </span><span>}</span>',
    '<span>}</span>',
  ]
  const md = pageToMarkdown(page(`<h2>Arguments</h2>${ecCode(lines)}<p>Call it once.</p>`), 'https://docs.routly.app/agents/api/')
  assert.match(
    md,
    /```json\n\{\n  "tool": "list_units",\n  "arguments": \{\n    "limit": 5,\n    "nextCursor": null\n  \}\n\}\n```/,
  )
  assert.match(md, /\n\nCall it once\.\n$/)
  assert.doesNotMatch(md, /`\{ "tool"/)
})

test('a Shiki-style highlighted block keeps its lines, indentation and language-json class', () => {
  const html = page(
    '<h2>Arguments</h2><pre class="shiki" style="background-color:#fff"><code class="language-json"><span class="line"><span style="color:#24292e">{</span></span>\n<span class="line"><span style="color:#24292e">  </span><span style="color:#032f62">"ok"</span><span style="color:#24292e">: </span><span style="color:#005cc5">true</span></span>\n<span class="line"><span style="color:#24292e">}</span></span></code></pre><p>Done.</p>',
  )
  const md = pageToMarkdown(html, 'https://docs.routly.app/agents/api/')
  assert.match(md, /```json\n\{\n  "ok": true\n\}\n```/)
})

test('a multiline TypeScript block keeps blank lines, indentation, template literals and backticks', () => {
  const lines = [
    '<span>// Blank line below, then a template literal.</span>',
    '\n',
    '<span>  const key = process.env.ROUTLY_KEY</span>',
    '\n',
    '<span>  const command = `routly call list_units --limit 5`</span>',
    '<span>  console.log(`${command} with ${key}`)</span>',
  ]
  const html = page(
    `<pre data-language="ts"><code>${lines.map((line) => ecLine(line)).join('')}</code></pre>`,
  )
  const md = pageToMarkdown(html, 'https://docs.routly.app/agents/api/')
  const block = md.match(/```ts\n([\s\S]*?)\n```/)?.[1]
  assert.equal(
    block,
    [
      '// Blank line below, then a template literal.',
      '',
      '  const key = process.env.ROUTLY_KEY',
      '',
      '  const command = `routly call list_units --limit 5`',
      '  console.log(`${command} with ${key}`)',
    ].join('\n'),
  )
})

test('a language-xxx class on pre works, entities decode and a longer fence wins over backticks in code', () => {
  const html = page(
    '<pre class="language-sh"><code>export ROUTLY_KEY=fsk_…\nroutly call list_units --limit 5</code></pre><pre><code>if (a &lt; b) {\n  return &amp;\n}</code></pre><pre><code>```json\n{}\n```</code></pre>',
  )
  const md = pageToMarkdown(html, 'https://docs.routly.app/agents/api/')
  assert.match(md, /```sh\nexport ROUTLY_KEY=fsk_…\nroutly call list_units --limit 5\n```/)
  assert.match(md, /```\nif \(a < b\) \{\n  return &\n\}\n```/)
  assert.match(md, /````\n```json\n\{\}\n```\n````/)
})

test('inline code, nested code and <br> in prose keep their shape', () => {
  const md = pageToMarkdown(
    page('<p>Run <code>routly call list_units --limit 5</code> with <code>ROUTLY_KEY</code>.<br>Then read <code>{"ok":true}</code> in <code>report.json</code>.</p>'),
    'https://docs.routly.app/agents/api/',
  )
  assert.match(
    md,
    /Run `routly call list_units --limit 5` with `ROUTLY_KEY`\.\nThen read `\{"ok":true\}` in `report\.json`\.\n$/,
  )
})

test('tables with inline code and pipes still read as Markdown tables', () => {
  const md = pageToMarkdown(
    page(
      '<table><thead><tr><th>Tool</th><th>What it answers</th></tr></thead><tbody><tr><td><code>list_units</code></td><td>Units and their status | camera state</td></tr></tbody></table>',
    ),
    'https://docs.routly.app/agents/api/',
  )
  assert.match(md, /\| Tool \| What it answers \|\n\| --- \| --- \|\n\| `list_units` \| Units and their status \\\| camera state \|/)
})

test('every Starlight tab panel and label appears in the twin, including hidden panels', () => {
  const tabs =
    '<starlight-tabs data-sync-key="transport" data-astro-cid-n72mru3u="true">' +
    '<div class="tablist-wrapper not-content" data-astro-cid-n72mru3u><ul role="tablist" data-astro-cid-n72mru3u>' +
    '<li role="presentation" class="tab" data-astro-cid-n72mru3u><a role="tab" href="#tab-panel-0-0" id="tab-0-0" aria-selected="true" tabindex="0" data-astro-cid-n72mru3u>HTTP</a></li>' +
    '<li role="presentation" class="tab" data-astro-cid-n72mru3u><a role="tab" href="#tab-panel-0-1" id="tab-0-1" aria-selected="false" tabindex="-1" data-astro-cid-n72mru3u>stdio</a></li>' +
    '<li role="presentation" class="tab" data-astro-cid-n72mru3u><a role="tab" href="#tab-panel-0-2" id="tab-0-2" aria-selected="false" tabindex="-1" data-astro-cid-n72mru3u>Third</a></li>' +
    '</ul></div>' +
    '<div id="tab-panel-0-0" aria-labelledby="tab-0-0" role="tabpanel"><p>Use the URL.</p>' +
    ecCode(['<span>{</span>', '<span class="indent">  </span><span>"transport"</span><span>: </span><span>"http"</span>', '<span>}</span>']) +
    '</div>' +
    '<div id="tab-panel-0-1" aria-labelledby="tab-0-1" role="tabpanel" hidden><p>Run the local server.</p><pre data-language="json"><code>' +
    ecLine('<span>{</span>') + ecLine('<span class="indent">  </span><span>"transport"</span><span>: </span><span>"stdio"</span>') + ecLine('<span>}</span>') +
    '</code></pre></div>' +
    '<div id="tab-panel-0-2" aria-labelledby="tab-0-2" role="tabpanel" tabindex="0" hidden><p>Third panel.</p></div>' +
    '<starlight-tabs-restore data-astro-cid-n72mru3u="true"></starlight-tabs-restore></starlight-tabs>'
  const md = pageToMarkdown(page(`<h2>Tabs</h2>${tabs}`), 'https://docs.routly.app/agents/api/')
  assert.match(md, /### HTTP\n\nUse the URL\.\n\n```json\n\{\n  "transport": "http"\n\}\n```/)
  assert.match(md, /### stdio\n\nRun the local server\.\n\n```json\n\{\n  "transport": "stdio"\n\}\n```/)
  assert.match(md, /### Third\n\nThird panel\./)
  assert.ok(md.indexOf('### HTTP') < md.indexOf('### stdio'))
  assert.ok(md.indexOf('### stdio') < md.indexOf('### Third'))
  assert.doesNotMatch(md, /Section titled/)
})

test('a numbered step keeps its fenced JSON block inside the list item', () => {
  const html = page(
    '<h2>Steps</h2>' +
      '<ol>' +
      `<li><p>Open the page.</p>${ecCode(['<span>{</span>', '<span class="indent">  </span><span>"tool"</span><span>: </span><span>"list_units"</span>', '<span>}</span>'])}</li>` +
      '<li><p>Then call it.</p></li>' +
      '</ol>',
  )
  const md = pageToMarkdown(html, 'https://docs.routly.app/agents/')
  assert.match(
    md,
    /\n\n1\. Open the page\.\n   ```json\n   \{\n     "tool": "list_units"\n   \}\n   ```\n2\. Then call it\.\n$/,
  )
})

test('a bullet whose only content is a code block keeps the fence under the bullet', () => {
  const html = page(
    '<ul><li><pre data-language="json"><code>{\n  "ok": true\n}</code></pre></li><li>Next.</li></ul>',
  )
  const md = pageToMarkdown(html, 'https://docs.routly.app/agents/')
  assert.match(md, /\n\n- ```json\n  \{\n    "ok": true\n  \}\n  ```\n- Next\.\n$/)
})

test('a code block in a blockquote is fenced with every line quoted, blank lines included', () => {
  const html = page(
    '<blockquote><p>Important.</p><pre data-language="json"><code>{\n\n  "ok": true\n}</code></pre></blockquote>',
  )
  const md = pageToMarkdown(html, 'https://docs.routly.app/agents/')
  assert.match(
    md,
    /\n\n> Important\.\n>\n> ```json\n> \{\n>\n>   "ok": true\n> \}\n> ```\n$/,
  )
  assert.doesNotMatch(md, /^```/m)
})

test('a code block alone in a blockquote stays entirely quoted', () => {
  const md = pageToMarkdown(
    page('<blockquote><pre class="shiki"><code class="language-json"><span class="line">{</span>\n<span class="line">  "ok": true</span>\n<span class="line">}</span></code></pre></blockquote>'),
    'https://docs.routly.app/agents/',
  )
  assert.match(md, /\n\n> ```json\n> \{\n>   "ok": true\n> \}\n> ```\n$/)
  assert.doesNotMatch(md, /^```/m)
})

test('a code block inside a table cell stays on one line as inline HTML code', () => {
  const html = page(
    '<table><thead><tr><th>Tool</th><th>Example</th></tr></thead><tbody><tr><td><code>add_unit</code></td><td><pre data-language="json"><code>{\n  "ok": true,\n  "tags": "a|b &amp; &lt;x&gt;"\n}</code></pre></td></tr><tr><td>plain</td><td>Before <pre data-language="ts"><code>const a = `x`\nreturn a</code></pre> after</td></tr></tbody></table>',
  )
  const md = pageToMarkdown(html, 'https://docs.routly.app/agents/')
  const lines = md.trimEnd().split('\n')
  const tableLines = lines.filter((line) => line.startsWith('|'))
  assert.equal(tableLines.length, 4)
  for (const row of tableLines) {
    assert.equal(row.split('\n').length, 1)
    assert.notEqual(row.trimStart().slice(0, 3), '```')
  }
  assert.equal(lines.filter((line) => line.includes('```')).length, 0)
  assert.match(
    md,
    /\| `add_unit` \| <code class="language-json">\{<br>  "ok": true,<br>  "tags": "a\\\|b &amp; &lt;x&gt;"<br>\}<\/code> \|/,
  )
  assert.match(md, /\| plain \| Before <code class="language-ts">const a = `x`<br>return a<\/code> after \|/)
  assert.ok(md.includes('"ok": true'))
  assert.ok(md.includes('return a'))
})

test('a fenced block inside a list in a blockquote keeps both containers on every line', () => {
  const html = page(
    '<blockquote><ol><li>Do this.<pre data-language="json"><code>{\n  "a": 1\n}</code></pre></li><li>Then that.</li></ol></blockquote>',
  )
  const md = pageToMarkdown(html, 'https://docs.routly.app/agents/')
  assert.match(md, /\n\n> 1\. Do this\.\n>    ```json\n>    \{\n>      "a": 1\n>    \}\n>    ```\n> 2\. Then that\.\n$/)
})
