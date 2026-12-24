// Structural checks for the help site. Run in default mode by `pnpm test`; full mode (--full or
// DOCS_VALIDATE_FULL=1, exposed as `pnpm validate:full`) adds the 1:1 navigation checks used by the final
// integration pull request.
//
//   node scripts/ai/validate-docs.mjs [--full] [--root <dir>]
//
// Default mode checks sidebar/file parity, frontmatter, internal links, image references, obvious secrets,
// JSON code fences and the MCP tool registry. It allows links to the planned programme slugs in
// scripts/ai/reference-registry.mjs so content pull requests can link pages that arrive at integration time.

import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import {
  EXCLUDED_PROGRAMME_SLUGS,
  EXPECTED_SIDEBAR_GROUPS,
  ALL_PROGRAMME_SLUGS,
  NAVIGATION_PROGRAMME_GROUPS,
  REFERENCE_TOOLS,
  USER_HELP_PROGRAMME_LABELS,
  referenceRegistryErrors,
} from './reference-registry.mjs'

const ROLES = ['Integrator', 'Dispatcher', 'Everyone']
const SECRET_ALLOW_MARKER = 'validate-docs-allow-secrets'
const SECRET_PATTERNS = [/fsk_[A-Za-z0-9_-]{12,}/g, /whsec_[A-Za-z0-9+/=_-]{16,}/g]
const IMAGE_EXTENSION = /\.(?:png|jpe?g|webp|gif|svg|avif|ico)$/i

const toPosix = (path) => path.split('\\').join('/')

function filesUnder(dir, predicate = () => true) {
  if (!existsSync(dir)) return []
  const found = []
  const walk = (current) => {
    for (const name of readdirSync(current).sort()) {
      const path = join(current, name)
      const stat = statSync(path)
      if (stat.isDirectory()) walk(path)
      else if (predicate(path)) found.push(path)
    }
  }
  walk(dir)
  return found
}

const isFile = (path) => existsSync(path) && statSync(path).isFile()

function unquote(value) {
  const text = value.trim()
  if (text.length >= 2 && ((text.startsWith('"') && text.endsWith('"')) || (text.startsWith("'") && text.endsWith("'")))) {
    return text.slice(1, -1)
  }
  return text
}

/** Reads the small frontmatter subset the articles use, without a YAML dependency. */
function parseFrontmatter(text) {
  const lines = text.split(/\r?\n/)
  if (lines[0]?.trim() !== '---') {
    return { data: {}, errors: ['frontmatter must start with --- on the first line'], body: text, bodyStartLine: 1 }
  }
  let end = -1
  for (let i = 1; i < lines.length; i++) {
    if (lines[i].trim() === '---') {
      end = i
      break
    }
  }
  if (end === -1) {
    return { data: {}, errors: ['frontmatter has no closing ---'], body: text, bodyStartLine: 1 }
  }
  const data = {}
  const errors = []
  let listKey = null
  for (let i = 1; i < end; i++) {
    const raw = lines[i]
    if (!raw.trim() || raw.trim().startsWith('#')) continue
    const top = /^([A-Za-z][\w-]*):(?:[ \t]+(.*))?$/.exec(raw)
    if (top) {
      const key = top[1]
      const rest = (top[2] ?? '').trim()
      listKey = null
      if (key === 'roles') {
        if (rest) {
          if (rest.startsWith('[') && rest.endsWith(']')) {
            data.roles = rest
              .slice(1, -1)
              .split(',')
              .map((item) => unquote(item))
              .filter(Boolean)
          } else {
            data.roles = [unquote(rest)]
          }
        } else {
          data.roles = []
          listKey = 'roles'
        }
      } else {
        data[key] = unquote(rest)
      }
      continue
    }
    const item = /^\s+-\s*(.*)$/.exec(raw)
    if (item && listKey) {
      data[listKey].push(unquote(item[1]))
      continue
    }
    errors.push(`unrecognised frontmatter line: ${raw.trim()}`)
  }
  const body = lines.slice(end + 1).join('\n')
  return { data, errors, body, bodyStartLine: end + 2 }
}

function isRealDate(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value))
  if (!match) return false
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const date = new Date(Date.UTC(year, month - 1, day))
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
}

function isOneSentence(value) {
  if (typeof value !== 'string' || !value.trim()) return false
  const text = value.trim()
  if (!text.endsWith('.')) return false
  const withoutAbbreviations = text.replace(/\b(?:e\.g|i\.e|etc|vs|Mr|Mrs|Ms|Dr|No)\./gi, 'abbrev')
  return !/[.!?]\s+[A-Z]/.test(withoutAbbreviations.slice(0, -1))
}

/**
 * A fence line's container: how many blockquote markers (`>`) and how many columns of list indentation or list
 * marker sit before the fence's own marker. `rest` is the line after that prefix.
 */
function fenceContainer(line) {
  let rest = line
  let quotes = 0
  while (true) {
    const match = /^ {0,3}> ?/.exec(rest)
    if (!match) break
    rest = rest.slice(match[0].length)
    quotes++
  }
  let contentIndent = 0
  const indent = /^[ \t]*/.exec(rest)[0]
  contentIndent += indent.length
  rest = rest.slice(indent.length)
  const list = /^(?:[-*+]|\d+[.)])[ \t]+/.exec(rest)
  if (list) {
    contentIndent += list[0].length
    rest = rest.slice(list[0].length)
  }
  return { quotes, contentIndent, rest }
}

/** The opening fence on a line, with its container, or null. */
function openFence(line) {
  const { quotes, contentIndent, rest } = fenceContainer(line)
  const open = /^(`{3,}|~{3,})(.*)$/.exec(rest)
  if (!open) return null
  const marker = open[1]
  // A backtick fence's info string may not contain a backtick.
  if (marker[0] === '`' && open[2].includes('`')) return null
  return { quotes, contentIndent, marker, tag: open[2].trim() }
}

/** A line with its blockquote markers removed, or null when it does not sit in `depth` blockquotes. */
function stripQuotes(line, depth) {
  let rest = line
  for (let q = 0; q < depth; q++) {
    const match = /^ {0,3}> ?/.exec(rest)
    if (!match) return null
    rest = rest.slice(match[0].length)
  }
  return rest
}

/**
 * Markdown fences with their raw text, plus a per-line fence mask. Line numbers are 1-based. Fences inside
 * blockquotes and list items (and both nested) are read relative to their container, so the code text is
 * dedented the way a Markdown renderer would.
 */
function scanFences(text) {
  const lines = text.split('\n')
  const inFence = new Array(lines.length).fill(false)
  const blocks = []
  let i = 0
  while (i < lines.length) {
    const open = openFence(lines[i])
    if (!open) {
      i++
      continue
    }
    const { quotes, contentIndent, marker, tag } = open
    const char = marker[0]
    const length = marker.length
    const start = i
    const rawLines = []
    const closing = new RegExp('^[ \\t]{0,3}' + char + '{' + length + ',}\\s*$')
    i++
    let closed = false
    while (i < lines.length) {
      let line = stripQuotes(lines[i], quotes)
      if (line === null) break
      let strip = 0
      while (strip < contentIndent && (line[strip] === ' ' || line[strip] === '\t')) strip++
      line = line.slice(strip)
      if (closing.test(line)) {
        closed = true
        i++
        break
      }
      rawLines.push(line)
      i++
    }
    for (let k = start; k < i; k++) inFence[k] = true
    blocks.push({ startLine: start + 1, info: tag, raw: rawLines.join('\n'), closed })
  }
  return { lines, inFence, blocks }
}

/** Replace inline code spans with spaces of the same length so links inside them are ignored. */
const maskInlineCode = (line) => line.replace(/(`+)[\s\S]*?\1/g, (match) => ' '.repeat(match.length))

function secretMatches(line) {
  const found = []
  for (const pattern of SECRET_PATTERNS) {
    pattern.lastIndex = 0
    for (const match of line.matchAll(pattern)) found.push(match[0])
  }
  return found
}

function isPlaceholderSecret(match) {
  const prefix = match.startsWith('fsk_') ? 'fsk_' : 'whsec_'
  const rest = match.slice(prefix.length)
  return rest === 'example' || /^x{2,}$/i.test(rest)
}

async function loadSidebar(root, errors) {
  const path = join(root, 'src', 'sidebar.mjs')
  if (!isFile(path)) {
    errors.push('src/sidebar.mjs is missing')
    return { groups: [], items: [] }
  }
  let mod
  try {
    mod = await import(`${pathToFileURL(path).href}?validate=${Date.now()}-${Math.random()}`)
  } catch (error) {
    errors.push(`cannot load src/sidebar.mjs: ${error.message}`)
    return { groups: [], items: [] }
  }
  if (!Array.isArray(mod.sidebar)) {
    errors.push('src/sidebar.mjs does not export a sidebar array')
    return { groups: [], items: [] }
  }
  const groups = mod.sidebar
  const items = []
  const collect = (entries, groupLabel) => {
    for (const entry of entries ?? []) {
      if (!entry || typeof entry !== 'object') continue
      if (Array.isArray(entry.items)) collect(entry.items, groupLabel ?? entry.label ?? '')
      else if (typeof entry.slug === 'string') items.push({ slug: entry.slug, label: entry.label, groupLabel })
    }
  }
  for (const group of groups) collect(group.items, group.label)
  return { groups, items }
}

const lineOfOffset = (text, offset) => text.slice(0, offset).split('\n').length

/**
 * Validates a help-site checkout. `root` is the repository root; `full` enables the navigation and programme
 * coverage checks. Returns { errors, stats }.
 */
export async function validateDocs(root, { full = false } = {}) {
  const treeRoot = resolve(root)
  const errors = []
  const stats = { articles: 0, sidebarItems: 0, links: 0, jsonFences: 0, toolHeadings: 0 }

  errors.push(...referenceRegistryErrors())

  const docsDir = join(treeRoot, 'src', 'content', 'docs')
  const articleFiles = filesUnder(docsDir, (path) => /\.mdx?$/i.test(path))
  const articles = new Map()
  for (const absolute of articleFiles) {
    const relPath = toPosix(relative(treeRoot, absolute))
    const relDocs = toPosix(relative(docsDir, absolute))
    const slug = relDocs.replace(/\.mdx?$/i, '')
    const text = readFileSync(absolute, 'utf8')
    const parsed = parseFrontmatter(text)
    if (slug === 'index') {
      articles.set(slug, { absolute, relPath, slug, text, isIndex: true, ...parsed })
    } else {
      articles.set(slug, { absolute, relPath, slug, text, isIndex: false, ...parsed })
    }
  }

  const sidebar = await loadSidebar(treeRoot, errors)
  const sidebarItems = sidebar.items
  stats.sidebarItems = sidebarItems.length

  // Sidebar slugs and article files exist 1:1.
  const sidebarCounts = new Map()
  for (const item of sidebarItems) {
    sidebarCounts.set(item.slug, (sidebarCounts.get(item.slug) ?? 0) + 1)
  }
  for (const [slug, count] of sidebarCounts) {
    if (count > 1) errors.push(`src/sidebar.mjs lists ${slug} ${count} times; each article must appear once`)
    const file = articles.get(slug)
    if (!file || file.isIndex) {
      errors.push(`src/sidebar.mjs lists ${slug}, but src/content/docs/${slug}.mdx does not exist`)
    }
  }
  for (const [slug, article] of articles) {
    if (article.isIndex) continue
    stats.articles++
    if (!sidebarCounts.has(slug)) {
      // Planned programme pages arrive in the menu with the final integration change; default mode defers
      // their sidebar entry so content pull requests can pass before navigation exists.
      if (full || !ALL_PROGRAMME_SLUGS.includes(slug)) {
        errors.push(`${article.relPath} is not listed in src/sidebar.mjs`)
      }
    }
  }

  // Frontmatter, code fences, links, images and secrets for every content file.
  for (const article of articles.values()) {
    const { relPath, body, bodyStartLine, data } = article

    if (!article.isIndex) {
      for (const error of article.errors) errors.push(`${relPath}: ${error}`)
      if (typeof data.title !== 'string' || !data.title.trim()) {
        errors.push(`${relPath}: frontmatter needs a non-empty title`)
      }
      if (!isOneSentence(data.description)) {
        errors.push(`${relPath}: frontmatter description must be one non-empty sentence ending with a full stop`)
      }
      if (!Array.isArray(data.roles) || data.roles.length === 0) {
        errors.push(`${relPath}: frontmatter roles must be a non-empty list of ${ROLES.join(', ')}`)
      } else {
        for (const role of data.roles) {
          if (!ROLES.includes(role)) {
            errors.push(`${relPath}: role "${role}" is not one of ${ROLES.join(', ')}`)
          }
        }
      }
      if (!('lastChecked' in data)) {
        errors.push(`${relPath}: frontmatter needs lastChecked as a real YYYY-MM-DD date`)
      } else if (!isRealDate(data.lastChecked)) {
        errors.push(`${relPath}: lastChecked "${data.lastChecked}" is not a real YYYY-MM-DD date`)
      }
      if ('earlyAccess' in data && !['true', 'false'].includes(String(data.earlyAccess).toLowerCase())) {
        errors.push(`${relPath}: earlyAccess must be true or false`)
      }
    }

    if (!article.isIndex && article.errors.length === 0 && !Array.isArray(data.roles)) {
      // already reported above; keep checking the rest
    }

    // JSON fences must parse.
    const fences = scanFences(body)
    for (const block of fences.blocks) {
      const tag = block.info.split(/\s+/)[0].toLowerCase()
      if (tag !== 'json') continue
      stats.jsonFences++
      const line = bodyStartLine + block.startLine - 1
      if (!block.closed) errors.push(`${relPath}:${line}: JSON code fence is not closed`)
      try {
        JSON.parse(block.raw)
      } catch (error) {
        errors.push(`${relPath}:${line}: invalid JSON in json code fence: ${error.message}`)
      }
    }

    // Imports and Screenshot / image references.
    const imports = new Map()
    for (const match of body.matchAll(/^\s*import\s+([A-Za-z_$][\w$]*)\s+from\s+['"]([^'"]+)['"]/gm)) {
      const [whole, ident, specifier] = match
      const isAsset =
        specifier.startsWith('.') &&
        (IMAGE_EXTENSION.test(specifier) || specifier.includes('/assets/') || specifier.includes('/public/'))
      const absolute = specifier.startsWith('.') ? resolve(dirname(article.absolute), specifier) : null
      imports.set(ident, { specifier, isAsset, absolute, exists: absolute ? isFile(absolute) : true })
      if (isAsset && !isFile(absolute)) {
        const line = bodyStartLine + lineOfOffset(body, match.index) - 1
        errors.push(`${relPath}:${line}: imported asset ${specifier} does not exist`)
      }
      void whole
    }
    const checkImagePath = (ref, line) => {
      if (!ref || /^(?:https?:|data:|mailto:|#)/i.test(ref)) return
      const clean = ref.split(/[?#]/)[0]
      if (!clean) return
      if (clean.startsWith('/')) {
        if (!isFile(join(treeRoot, 'public', clean.slice(1)))) {
          errors.push(`${relPath}:${line}: image ${ref} does not exist under public/`)
        }
        return
      }
      const absolute = clean.startsWith('.') || clean.startsWith('/')
        ? resolve(dirname(article.absolute), clean)
        : resolve(dirname(article.absolute), clean)
      if (!isFile(absolute)) errors.push(`${relPath}:${line}: image ${ref} does not exist`)
    }
    for (const match of body.matchAll(/<Screenshot\b([^>]*?)\/?>/g)) {
      const attrs = match[1]
      const line = bodyStartLine + lineOfOffset(body, match.index) - 1
      const src = /\bsrc\s*=\s*(?:\{([^}]*)\}|"([^"]*)"|'([^']*)')/.exec(attrs)
      if (!src) {
        errors.push(`${relPath}:${line}: <Screenshot> has no src; a screenshot placeholder must not ship in an article`)
        continue
      }
      const expression = src[1]
      const literal = src[2] ?? src[3]
      if (expression !== undefined) {
        const ident = expression.trim()
        const imported = imports.get(ident)
        if (!imported) {
          errors.push(`${relPath}:${line}: <Screenshot> src={${ident}} is not imported`)
        } else if (imported.absolute && !imported.exists) {
          errors.push(`${relPath}:${line}: <Screenshot> src={${ident}} points at a missing file`)
        }
      } else if (literal !== undefined) {
        checkImagePath(literal, line)
      }
    }
    for (const match of body.matchAll(/<(?:img|Image)\b[^>]*?\bsrc\s*=\s*(?:\{([^}]*)\}|"([^"]*)"|'([^']*)')[^>]*>/gi)) {
      const line = bodyStartLine + lineOfOffset(body, match.index) - 1
      const expression = match[1]
      const literal = match[2] ?? match[3]
      if (expression !== undefined) {
        const ident = expression.trim()
        if (imports.has(ident) && imports.get(ident).absolute && !imports.get(ident).exists) {
          errors.push(`${relPath}:${line}: image src={${ident}} points at a missing file`)
        }
      } else if (literal !== undefined) {
        checkImagePath(literal, line)
      }
    }

    // Markdown links, reference-style definitions and hrefs, ignoring fenced code and inline code.
    const checkLink = (raw, line) => {
      stats.links++
      const target = raw.trim().replace(/^<|>$/g, '')
      if (!target) return
      if (/^(?:https?:|mailto:|tel:|#)/i.test(target)) return
      if (/^[a-z][a-z0-9+.-]*:/i.test(target)) return
      const path = target.split('#')[0].split('?')[0]
      if (path === '') return
      if (path === '/') return
      if (path.startsWith('//')) {
        errors.push(`${relPath}:${line}: link ${raw} is not root-relative; use a path starting with /`)
        return
      }
      if (!path.startsWith('/')) {
        errors.push(`${relPath}:${line}: link ${raw} must be root-relative; use a path starting with / and ending with /`)
        return
      }
      const rest = path.slice(1)
      if (path.endsWith('/')) {
        const slug = rest.slice(0, -1)
        if (articles.has(slug) && !articles.get(slug).isIndex) return
        if (ALL_PROGRAMME_SLUGS.includes(slug)) return
        errors.push(`${relPath}:${line}: link ${raw} does not resolve to an existing article or a file under public/`)
        return
      }
      if (isFile(join(treeRoot, 'public', rest))) return
      if ((articles.has(rest) && !articles.get(rest).isIndex) || ALL_PROGRAMME_SLUGS.includes(rest)) {
        errors.push(`${relPath}:${line}: link ${raw} points at an article slug and must end with /`)
        return
      }
      errors.push(`${relPath}:${line}: link ${raw} does not resolve to an existing article or a file under public/`)
    }
    for (let i = 0; i < fences.lines.length; i++) {
      if (fences.inFence[i]) continue
      const line = bodyStartLine + i
      const rawLine = fences.lines[i]
      const masked = maskInlineCode(rawLine)
      const withoutImages = masked.replace(/!\[[^\]]*\]\([^)]*\)/g, (match) => ' '.repeat(match.length))
      for (const match of withoutImages.matchAll(/\]\(\s*(?:<([^>\s]+)>|([^)\s]+))(?:\s+["'][^)]*["'])?\s*\)/g)) {
        checkLink(match[1] ?? match[2], line)
      }
      for (const match of withoutImages.matchAll(/\bhref\s*=\s*["']([^"']*)["']/g)) {
        checkLink(match[1], line)
      }
      const definition = /^\s{0,3}\[([^\]]+)\]:\s*(?:<([^>\s]+)>|(\S+))/.exec(masked)
      if (definition && !definition[1].startsWith('^')) {
        checkLink(definition[2] ?? definition[3], line)
      }
      for (const match of masked.matchAll(/!\[[^\]]*\]\(([^)\s]+)(?:\s+["'][^)]*["'])?\)/g)) {
        checkImagePath(match[1], line)
      }
    }

    // Obvious secrets, unless the line (or the line just above) carries the explicit allowlist marker.
    const allLines = article.text.split(/\r?\n/)
    for (let i = 0; i < allLines.length; i++) {
      const lineText = allLines[i]
      if (lineText.includes(SECRET_ALLOW_MARKER) || (i > 0 && allLines[i - 1].includes(SECRET_ALLOW_MARKER))) continue
      for (const secret of secretMatches(lineText)) {
        if (isPlaceholderSecret(secret)) continue
        errors.push(
          `${relPath}:${i + 1}: possible secret ${secret} found; use a placeholder such as fsk_… or whsec_… (or an explicit ${SECRET_ALLOW_MARKER} comment)`,
        )
      }
    }
  }

  // Registry coverage: for every reference article that already exists, each assigned tool has its own heading once.
  const headingCounts = new Map()
  for (const [slug, tools] of Object.entries(REFERENCE_TOOLS)) {
    const article = articles.get(slug)
    if (!article || article.isIndex) {
      if (full) errors.push(`full: reference article src/content/docs/${slug}.mdx is missing`)
      continue
    }
    const fences = scanFences(article.body)
    for (let i = 0; i < fences.lines.length; i++) {
      if (fences.inFence[i]) continue
      const heading = /^#{2,6}\s+(.*?)\s*$/.exec(fences.lines[i])
      if (!heading) continue
      const text = heading[1].trim()
      const toolMatch = /^`([a-z][a-z0-9_]*)`$/.exec(text)
      if (!toolMatch) continue
      const tool = toolMatch[1]
      if (tools.includes(tool)) {
        const line = article.bodyStartLine + i
        const key = `${slug}\n${tool}`
        const list = headingCounts.get(key) ?? []
        list.push(line)
        headingCounts.set(key, list)
        stats.toolHeadings++
      }
    }
    for (const tool of tools) {
      const lines = headingCounts.get(`${slug}\n${tool}`) ?? []
      if (lines.length === 0) {
        errors.push(`${article.relPath}: assigned tool \`${tool}\` has no heading (use ### \`${tool}\`)`)
      } else if (lines.length > 1) {
        errors.push(`${article.relPath}: assigned tool \`${tool}\` has ${lines.length} headings at lines ${lines.join(', ')}; expected once`)
      }
    }
  }

  if (!full) return { errors, stats }

  // Full mode: the programme is complete and navigation is 1:1 across sidebar, home and README.
  const excluded = new Set(EXCLUDED_PROGRAMME_SLUGS)
  for (const slug of ALL_PROGRAMME_SLUGS) {
    if (excluded.has(slug)) continue
    const article = articles.get(slug)
    if (!article || article.isIndex) {
      errors.push(`full: planned article ${slug} is missing (expected src/content/docs/${slug}.mdx)`)
    }
    if (!sidebarCounts.has(slug)) errors.push(`full: planned article ${slug} is not listed in src/sidebar.mjs`)
  }

  const sidebarLabels = sidebar.groups.map((group) => group?.label)
  if (sidebarLabels.join('\n') !== EXPECTED_SIDEBAR_GROUPS.join('\n')) {
    errors.push(`full: sidebar groups must be ${EXPECTED_SIDEBAR_GROUPS.join(', ')} in order; found ${sidebarLabels.join(', ')}`)
  }
  for (const expected of NAVIGATION_PROGRAMME_GROUPS) {
    const group = sidebar.groups.find((candidate) => candidate?.label === expected.label)
    if (!group) {
      errors.push(`full: sidebar group "${expected.label}" is missing`)
      continue
    }
    const actual = (group.items ?? [])
      .map((item) => item?.slug)
      .filter((slug) => ALL_PROGRAMME_SLUGS.includes(slug))
    for (const item of group.items ?? []) {
      const expectedLabel = USER_HELP_PROGRAMME_LABELS[item?.slug]
      if (expectedLabel && item.label !== expectedLabel) {
        errors.push(`full: sidebar label for ${item.slug} must be "${expectedLabel}"; found "${item.label}"`)
      }
    }
    if (actual.join('\n') !== expected.slugs.join('\n')) {
      const missing = expected.slugs.filter((slug) => !actual.includes(slug))
      const extra = actual.filter((slug) => !expected.slugs.includes(slug))
      const detail = [
        missing.length ? `missing ${missing.join(', ')}` : '',
        extra.length ? `unexpected ${extra.join(', ')}` : '',
        !missing.length && !extra.length ? 'wrong order' : '',
      ]
        .filter(Boolean)
        .join('; ')
      errors.push(`full: sidebar group "${expected.label}" does not match the planned articles (${detail})`)
    }
  }

  const sidebarSlugs = [...sidebarCounts.keys()]

  // Home page links every sidebar slug once.
  const home = articles.get('index')
  if (!home) {
    errors.push('full: src/content/docs/index.mdx is missing')
  } else {
    const homeLinks = new Map()
    const addHome = (raw) => {
      const path = raw.split('#')[0].split('?')[0]
      if (!path.startsWith('/') || path === '/' || !path.endsWith('/') || path.startsWith('//')) return
      const slug = path.slice(1, -1)
      homeLinks.set(slug, (homeLinks.get(slug) ?? 0) + 1)
    }
    const fences = scanFences(home.body)
    for (let i = 0; i < fences.lines.length; i++) {
      if (fences.inFence[i]) continue
      const masked = maskInlineCode(fences.lines[i]).replace(/!\[[^\]]*\]\([^)]*\)/g, '')
      for (const match of masked.matchAll(/\]\(\s*(\/[^)\s]*)/g)) addHome(match[1])
      for (const match of masked.matchAll(/\bhref\s*=\s*["'](\/[^"']*)["']/g)) addHome(match[1])
    }
    for (const slug of sidebarSlugs) {
      const count = homeLinks.get(slug) ?? 0
      if (count !== 1) errors.push(`full: src/content/docs/index.mdx links ${slug} ${count} times; expected once`)
    }
    for (const slug of homeLinks.keys()) {
      if (!sidebarCounts.has(slug)) errors.push(`full: src/content/docs/index.mdx links ${slug}, which is not in src/sidebar.mjs`)
    }
  }

  // README Articles tables link every sidebar slug once.
  const readmePath = join(treeRoot, 'README.md')
  if (!isFile(readmePath)) {
    errors.push('full: README.md is missing')
  } else {
    const readme = readFileSync(readmePath, 'utf8')
    const lines = readme.split(/\r?\n/)
    const start = lines.findIndex((line) => /^##\s+Articles\s*$/.test(line))
    if (start === -1) {
      errors.push('full: README.md has no "## Articles" section')
    } else {
      let end = lines.length
      for (let i = start + 1; i < lines.length; i++) {
        if (/^##\s+/.test(lines[i])) {
          end = i
          break
        }
      }
      const section = lines.slice(start + 1, end).join('\n')
      const readmeLinks = new Map()
      const addReadme = (slug) => readmeLinks.set(slug, (readmeLinks.get(slug) ?? 0) + 1)
      for (const match of section.matchAll(/https:\/\/docs\.routly\.app\/([A-Za-z0-9_/-]+)\//g)) addReadme(match[1])
      for (const match of section.matchAll(/\]\(\s*\/([A-Za-z0-9_/-]+)\/\s*\)/g)) addReadme(match[1])
      for (const slug of sidebarSlugs) {
        const count = readmeLinks.get(slug) ?? 0
        if (count !== 1) errors.push(`full: README.md Articles tables link ${slug} ${count} times; expected once`)
      }
      for (const slug of readmeLinks.keys()) {
        if (!sidebarCounts.has(slug)) errors.push(`full: README.md Articles tables link ${slug}, which is not in src/sidebar.mjs`)
      }
    }
  }

  // No public promise of /docs/agent-access.
  for (const article of articles.values()) {
    for (let i = 0; i < article.text.split(/\r?\n/).length; i++) {
      if (article.text.split(/\r?\n/)[i].includes('/docs/agent-access')) {
        errors.push(`${article.relPath}:${i + 1}: public article text must not promise /docs/agent-access`)
      }
    }
  }
  if (isFile(readmePath)) {
    const readme = readFileSync(readmePath, 'utf8')
    readme.split(/\r?\n/).forEach((line, index) => {
      if (line.includes('/docs/agent-access')) {
        errors.push(`README.md:${index + 1}: public text must not promise /docs/agent-access`)
      }
    })
  }

  return { errors, stats }
}

const direct = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)
if (direct) {
  const args = process.argv.slice(2)
  const full = args.includes('--full') || process.env.DOCS_VALIDATE_FULL === '1'
  const rootFlag = args.indexOf('--root')
  const root =
    rootFlag !== -1 && args[rootFlag + 1]
      ? resolve(args[rootFlag + 1])
      : resolve(dirname(fileURLToPath(import.meta.url)), '..', '..')
  const result = await validateDocs(root, { full })
  if (result.errors.length) {
    const mode = full ? 'Full docs validation' : 'Docs validation'
    console.error(`${mode} failed with ${result.errors.length} problem${result.errors.length === 1 ? '' : 's'}:`)
    for (const error of result.errors) console.error(`- ${error}`)
    if (full) {
      console.error('Full mode expects the complete programme navigation and articles; default mode checks this checkpoint only.')
    }
    process.exit(1)
  }
  const { articles, sidebarItems, links, jsonFences, toolHeadings } = result.stats
  console.log(
    `${full ? 'Full docs validation' : 'Docs validation'} passed: ${articles} articles, ${sidebarItems} sidebar items, ${links} links, ${jsonFences} JSON fences, ${toolHeadings} tool headings.`,
  )
}
