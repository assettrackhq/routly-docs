// A built page as Markdown, for answer engines and the AI assistants that read a page for a person (ChatGPT, Claude,
// Perplexity): the page's <main> without the layout, pictures, scripts and controls, links made absolute, under a
// front matter with its title, URL and description. build-markdown.mjs writes one beside every page at <page>/index.md.

import { ELEMENT_NODE, TEXT_NODE, parse } from 'ultrahtml'

// Left out with all they hold: what only works or only means something on screen.
const SKIP = new Set(['script', 'style', 'svg', 'template', 'noscript', 'button', 'input', 'select', 'textarea', 'output', 'video', 'audio', 'img', 'picture', 'iframe', 'canvas', 'form', 'nav', 'dialog'])
const BLOCK = new Set(['p', 'div', 'section', 'article', 'aside', 'header', 'footer', 'figure', 'figcaption', 'details', 'main', 'dl', 'dd', 'label', 'fieldset'])

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', mdash: '—', ndash: '–', hellip: '…', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', times: '×', middot: '·', rarr: '→' }
const decode = (s) =>
  s.replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (m, e) =>
    e[0] === '#' ? String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : Number(e.slice(1))) : (ENTITIES[e] ?? m),
  )

const hidden = (n) => 'hidden' in n.attributes || n.attributes['aria-hidden'] === 'true' || n.attributes['data-md'] === 'skip'
const blocks = (s) => `\n\n${s.trim()}\n\n`
const tidy = (s) => s.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim()

/** An element's children as Markdown; `url` makes its links absolute. */
function children(node, url, ctx) {
  return node.children.map((c) => md(c, url, ctx)).join('')
}

const hasClass = (node, name) =>
  node.type === ELEMENT_NODE && typeof node.attributes.class === 'string' && node.attributes.class.split(/\s+/).includes(name)

/** Text of a node with its whitespace as written in the markup, decoded, skipping skipped and hidden parts. */
function rawText(node) {
  if (node.type === TEXT_NODE) return decode(node.value)
  if (node.type !== ELEMENT_NODE) return node.children ? node.children.map(rawText).join('') : ''
  const name = node.name.toLowerCase()
  if (SKIP.has(name) || hidden(node)) return ''
  if (name === 'br') return '\n'
  return (node.children ?? []).map(rawText).join('')
}

/** Elements with the given class below `node`, in document order, not descending into a match. */
function byClass(node, name, found = []) {
  for (const child of node.children ?? []) {
    if (child.type !== ELEMENT_NODE || hidden(child) || SKIP.has(child.name.toLowerCase())) continue
    if (hasClass(child, name)) found.push(child)
    else byClass(child, name, found)
  }
  return found
}

/** The code text of a <pre>, one line per Expressive Code / Shiki line wrapper, or its raw text. */
function preText(pre) {
  const ecLines = byClass(pre, 'ec-line')
  if (ecLines.length) return ecLines.map((line) => rawText(line).replace(/\r?\n/g, '')).join('\n')
  const lines = byClass(pre, 'line')
  if (lines.length) return lines.map((line) => rawText(line).replace(/\r?\n/g, '')).join('\n')
  return rawText(pre).replace(/\r\n/g, '\n').replace(/\n$/, '')
}

/** The code block's language: Expressive Code's data-language, or a language-xxx class on pre/code. */
function preLanguage(pre) {
  const fromNode = (node) => {
    if (node.type !== ELEMENT_NODE) return ''
    const data = node.attributes['data-language']
    if (typeof data === 'string' && data.trim()) return data.trim()
    const match = /(?:^|\s)language-([A-Za-z0-9_+#.-]+)/.exec(node.attributes.class ?? '')
    if (match) return match[1]
    return ''
  }
  const direct = fromNode(pre)
  if (direct) return /^[A-Za-z0-9_+#.-]+$/.test(direct) ? direct : ''
  const walk = (node) => {
    for (const child of node.children ?? []) {
      if (child.type !== ELEMENT_NODE) continue
      const language = fromNode(child)
      if (language) return language
      const nested = walk(child)
      if (nested) return nested
    }
    return ''
  }
  const found = walk(pre)
  return /^[A-Za-z0-9_+#.-]+$/.test(found) ? found : ''
}

/** A fenced Markdown code block; the fence is longer than any backtick run in the content. */
function fenced(language, content) {
  const runs = content.match(/`+/g) ?? []
  const longest = runs.reduce((max, run) => Math.max(max, run.length), 0)
  const fence = '`'.repeat(Math.max(3, longest + 1))
  return content ? `${fence}${language}\n${content}\n${fence}` : `${fence}${language}\n${fence}`
}

/** Every panel of Starlight's <Tabs>, in order, each under a heading with its tab label. */
function tabsToMarkdown(node, url, ctx) {
  const tabs = []
  const panels = []
  const walk = (current) => {
    for (const child of current.children ?? []) {
      if (child.type !== ELEMENT_NODE) continue
      if (child.attributes.role === 'tab') tabs.push(child)
      else if (child.attributes.role === 'tabpanel') panels.push(child)
      else walk(child)
    }
  }
  walk(node)
  const labelsById = new Map()
  for (const tab of tabs) if (typeof tab.attributes.id === 'string') labelsById.set(tab.attributes.id, rawText(tab))
  const parts = []
  panels.forEach((panel, index) => {
    const label =
      labelsById.get(panel.attributes['aria-labelledby']) ??
      (tabs[index] ? rawText(tabs[index]) : `Tab ${index + 1}`)
    const content = tidy(children(panel, url, ctx))
    parts.push(blocks(`### ${label.replace(/\s+/g, ' ').trim()}${content ? `\n\n${content}` : ''}`))
  })
  return parts.join('')
}

function md(node, url, ctx) {
  if (node.type === TEXT_NODE) return decode(node.value).replace(/\s+/g, ' ')
  if (node.type !== ELEMENT_NODE) return node.children ? children(node, url, ctx) : ''
  const name = node.name.toLowerCase()
  if (SKIP.has(name) || hidden(node)) return ''
  const inner = () => children(node, url, ctx)
  // Before `code`: a <pre> keeps its lines, indentation and language as a fenced code block. A table cell
  // has to stay on one line, so there it becomes inline HTML code with <br> between lines.
  if (name === 'pre') {
    const text = preText(node).replace(/\r\n?/g, '\n')
    const language = preLanguage(node)
    if (ctx.table > 0) {
      const escaped = text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/\|/g, '\\|')
        .replace(/\n/g, '<br>')
      const cls = language
        ? ` class="language-${language.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')}"`
        : ''
      ctx.cellCode.push(`<code${cls}>${escaped}</code>`)
      return `\uE000CELLCODE${ctx.cellCode.length - 1}\uE001`
    }
    const block = fenced(language, text)
    ctx.codeBlocks.push(block)
    return blocks(`\uE000CODE${ctx.codeBlocks.length - 1}\uE001`)
  }
  if (name === 'starlight-tabs') return tabsToMarkdown(node, url, ctx)
  const inline = () => inner().replace(/\s+/g, ' ').trim()
  const heading = /^h([1-6])$/.exec(name)
  // A headline split into words for its animation hides the words and says itself in aria-label.
  if (heading) return blocks(`${'#'.repeat(Number(heading[1]))} ${inline() || decode(node.attributes['aria-label'] ?? '')}`)
  switch (name) {
    case 'br':
      return '\n'
    case 'a': {
      const href = node.attributes.href
      const raw = inner()
      const target = href && !href.startsWith('#') && !href.startsWith('javascript:') ? new URL(decode(href), url).href : null
      // A card made a link: its heading and text as they are, the link after them under the heading's name.
      if (/^#+ /m.test(raw)) return target ? blocks(`${tidy(raw)}\n\n[${raw.match(/^#+ (.+)$/m)[1].trim()}](${target})`) : raw
      const text = inline()
      // Spaced, as links set side by side as buttons have nothing between them; a link to a part of the same
      // page (href="#contact") keeps its text, spaced the same way.
      if (!text) return ''
      return target ? ` [${text}](${target}) ` : ` ${text} `
    }
    case 'strong':
    case 'b': {
      const text = inline()
      return text ? ` **${text}** ` : ''
    }
    case 'em':
    case 'i': {
      const text = inline()
      return text ? ` *${text}* ` : ''
    }
    case 'span':
    case 'small':
    case 'time':
      // Spaced, as spans laid out apart on screen often have nothing between them in the markup.
      return ` ${inner()} `
    case 'code':
      return `\`${inline()}\``
    case 'summary':
      return blocks(`### ${inline()}`)
    case 'dt':
      return blocks(`**${inline()}**`)
    case 'blockquote':
      return blocks(tidy(inner()).replace(/^/gm, '> '))
    case 'ul':
    case 'ol': {
      const items = node.children.filter((c) => c.type === ELEMENT_NODE && c.name === 'li' && !hidden(c))
      const lines = items.map((li, i) => {
        const marker = name === 'ol' ? `${i + 1}. ` : '- '
        return marker + tidy(children(li, url, ctx)).replace(/\n+/g, '\n').replace(/\n/g, `\n${' '.repeat(marker.length)}`)
      })
      return lines.length ? blocks(lines.join('\n')) : ''
    }
    case 'table': {
      const rows = []
      const walk = (n) => {
        for (const c of n.children ?? []) {
          if (c.type !== ELEMENT_NODE) continue
          if (c.name === 'tr') rows.push(c.children.filter((d) => d.type === ELEMENT_NODE && (d.name === 'td' || d.name === 'th')).map((d) => {
            ctx.table++
            const cell = tidy(children(d, url, ctx))
            ctx.table--
            return cell.replace(/\s+/g, ' ').replace(/\|/g, '\\|')
          }))
          else walk(c)
        }
      }
      walk(node)
      if (!rows.length) return ''
      const width = Math.max(...rows.map((r) => r.length))
      const line = (r) => `| ${Array.from({ length: width }, (_, i) => r[i] ?? '').join(' | ')} |`
      return blocks([line(rows[0]), line(Array(width).fill('---')), ...rows.slice(1).map(line)].join('\n'))
    }
    default:
      return BLOCK.has(name) ? blocks(inner()) : inner()
  }
}

const attr = (html, re) => decode(html.match(re)?.[1] ?? '')

/**
 * The content of a <meta name=…> tag. HTML minifiers sort attributes and drop their quotes
 * (`<meta content="noindex" name=robots>`), so the tag is read attribute by attribute, not by one fixed shape.
 */
function meta(html, name) {
  for (const [tag] of html.matchAll(/<meta\b[^>]*>/gi)) {
    const attrs = {}
    for (const m of tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/g)) attrs[m[1].toLowerCase()] = m[2] ?? m[3] ?? m[4]
    if (attrs.name?.toLowerCase() === name) return decode(attrs.content ?? '')
  }
  return ''
}

// A tag with its attributes, a quoted value (which may hold '>') consumed whole; then one attribute of it.
const TAG = /<([a-zA-Z][\w:-]*)((?:\s+[^\s"'<>/=]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'<>]+))?)*)\s*(\/?)>/g
const ATTR = /\s+([^\s"'<>/=]+)(?:\s*=\s*("[^"]*"|'[^']*'|[^\s"'<>]+))?/g

/**
 * Markup with every attribute value in quotes. Minifiers drop the quotes where HTML allows it (`href=/pricing/`),
 * and ultrahtml misreads such a value when it holds a slash or a '#': the link loses its href.
 */
const quoteAttributes = (html) =>
  html.replace(TAG, (_, name, attrs, slash) => {
    const quoted = attrs.replace(ATTR, (_, key, value) =>
      value === undefined ? ` ${key}` : /^["']/.test(value) ? ` ${key}=${value}` : ` ${key}="${value}"`,
    )
    return `<${name}${quoted}${slash ? ' /' : ''}>`
  })

/**
 * The prefix a fenced block's later lines need to stay inside the blockquote or list item it starts in: the
 * whitespace, quote markers and list marker to the left of the fence, with a list marker turned into spaces of
 * the same length. Anything else to the left of the fence (ordinary text) means no continuation prefix.
 */
function continuationPrefix(before) {
  if (/^[ \t>]*$/.test(before)) return before
  const listMarker = /^([ \t>]*?)([ \t]*)([-*+]|\d+[.)])([ \t]+)$/.exec(before)
  if (listMarker) {
    return listMarker[1] + ' '.repeat(listMarker[2].length + listMarker[3].length + listMarker[4].length)
  }
  return ''
}

/**
 * Replaces code placeholders with their fences once the surrounding text is settled. A placeholder that sits
 * inside a blockquote or a list item gets its continuation lines prefixed too, so the whole fence stays inside
 * the quote or item instead of breaking out of it.
 */
function restoreCode(text, codeBlocks) {
  return text.replace(/\uE000CODE(\d+)\uE001/g, (match, index, offset, full) => {
    const block = codeBlocks[Number(index)]
    const lineStart = full.lastIndexOf('\n', offset - 1) + 1
    const before = full.slice(lineStart, offset)
    const lineEnd = full.indexOf('\n', offset + match.length)
    const after = full.slice(offset + match.length, lineEnd === -1 ? full.length : lineEnd)
    const continuation = after.trim() === '' ? continuationPrefix(before) : ''
    const lines = block.split('\n')
    return lines
      .map((line, i) => {
        if (i === 0 || !continuation) return line
        return line === '' ? continuation.replace(/[ \t]+$/, '') : continuation + line
      })
      .join('\n')
  })
}

/** One built page as Markdown with its front matter, or null for a page search engines are told to skip. */
export function pageToMarkdown(html, url) {
  if (/noindex/i.test(meta(html, 'robots'))) return null
  const title = attr(html, /<title>([^<]*)<\/title>/)
  const description = meta(html, 'description')
  const main = html.match(/<main\b[\s\S]*<\/main>/)?.[0]
  if (!main) return null
  // Markdown's own characters in the text stay as they are: the pages use few, and escaping them all reads worse.
  // Comments go first: ultrahtml drops the text right before one, and React islands put <!-- --> between text runs.
  const ctx = { codeBlocks: [], cellCode: [], table: 0 }
  const converted = md(parse(quoteAttributes(main.replace(/<!--[\s\S]*?-->/g, ''))), url, ctx)
  const cleaned = tidy(converted)
    .split('\n')
    .map((line) =>
      // A line holding a code placeholder keeps the spacing a list item or blockquote put before it.
      line.includes('\uE000')
        ? line
        : line
            .replace(/ +([.,;:!?)])/g, '$1')
            .replace(/([(]) +/g, '$1')
            .replace(/ {2,}/g, ' '),
    )
    .join('\n')
  const body = restoreCode(cleaned, ctx.codeBlocks).replace(/\uE000CELLCODE(\d+)\uE001/g, (_, index) => ctx.cellCode[Number(index)])
  const yaml = (s) => JSON.stringify(s)
  return `---\ntitle: ${yaml(title)}\nurl: ${url}\ndescription: ${yaml(description)}\n---\n\n${body}\n`
}

