// node --test: the structural docs validator, exercised on throwaway fixture trees.
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { after, test } from 'node:test'
import { validateDocs } from './validate-docs.mjs'
import {
  EXPECTED_REFERENCE_COUNTS,
  EXCLUDED_PROGRAMME_SLUGS,
  EXPECTED_SIDEBAR_GROUPS,
  ALL_PROGRAMME_SLUGS,
  NAVIGATION_PROGRAMME_GROUPS,
  PROGRAMME_GROUPS,
  PROGRAMME_SLUGS,
  REFERENCE_TOOLS,
  TOOL_NAMES,
  USER_HELP_PROGRAMME_LABELS,
  USER_HELP_PROGRAMME_SLUGS,
  assertReferenceRegistry,
  referenceRegistryErrors,
} from './reference-registry.mjs'

const roots = []
after(() => {
  for (const root of roots) rmSync(root, { recursive: true, force: true })
})

const write = (root, relPath, text) => {
  const path = join(root, relPath)
  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path, text)
  return path
}

const frontmatter = ({ title = 'An article', description = 'A valid one-sentence description.', roles = ['Everyone'], lastChecked = '2026-01-02', earlyAccess } = {}) =>
  [
    '---',
    `title: ${title}`,
    `description: ${description}`,
    'roles:',
    ...roles.map((role) => `  - ${role}`),
    ...(lastChecked ? [`lastChecked: ${lastChecked}`] : []),
    ...(earlyAccess === undefined ? [] : [`earlyAccess: ${earlyAccess}`]),
    '---',
    '',
  ].join('\n')

const article = (body, options) => `${frontmatter(options)}\n${body}\n`

const sidebarSource = (groups) =>
  `export const sidebar = ${JSON.stringify(
    groups.map((group) => ({
      label: group.label,
      items: group.slugs.map((slug) => ({ label: USER_HELP_PROGRAMME_LABELS[slug] ?? slug.split('/').pop(), slug })),
    })),
    null,
    2,
  )}\n`

/** A small but valid site: one article per existing group, plus assets the article refers to. */
function makeFixture() {
  const root = mkdtempSync(join(tmpdir(), 'routly-validate-'))
  roots.push(root)
  write(
    root,
    'src/sidebar.mjs',
    sidebarSource([
      { label: 'Devices', slugs: ['devices/one'] },
      { label: 'Footage', slugs: ['footage/one'] },
      { label: 'Fleet and access', slugs: ['fleet-and-access/one'] },
    ]),
  )
  write(
    root,
    'src/content/docs/devices/one.mdx',
    [
      '---',
      'title: One',
      'description: A valid one-sentence description.',
      'roles:',
      '  - Integrator',
      'lastChecked: 2026-01-02',
      '---',
      '',
      'A paragraph with a [link](/devices/one/) and a [planned link](/agents-and-api/connect-agents/).',
      '',
      'Inline code `[not a link](/nowhere/)` is ignored.',
      '',
      '```text',
      '[also ignored](/nowhere/)',
      '```',
      '',
      '```json',
      '{ "ok": true }',
      '```',
      '',
      'See [the home page](/) and an [external site](https://example.com/missing/).',
      '',
    ].join('\n'),
  )
  write(
    root,
    'src/content/docs/footage/one.mdx',
    article('# Footage\n\nA page with a [twin](/footage/one/).'),
  )
  write(
    root,
    'src/content/docs/fleet-and-access/one.mdx',
    article('# Fleet\n\nA page with a [twin](/fleet-and-access/one/).'),
  )
  write(root, 'public/robots.txt', 'User-agent: *\n')
  write(root, 'public/images/present.png', 'png')
  return root
}

const validBody = 'A body with a [link](/devices/one/).'

const fullSidebarGroups = () => {
  const existing = [
    { label: 'Devices', slugs: ['devices/one'] },
    { label: 'Footage', slugs: ['footage/one'] },
    { label: 'Fleet and access', slugs: ['fleet-and-access/one'] },
  ]
  return EXPECTED_SIDEBAR_GROUPS.map((label) => ({
    label,
    slugs: [
      ...(existing.find((group) => group.label === label)?.slugs ?? []),
      ...(NAVIGATION_PROGRAMME_GROUPS.find((group) => group.label === label)?.slugs ?? []),
    ],
  }))
}

test('the registry describes 52 unique MCP tools with the expected per-page counts', () => {
  assert.deepEqual(referenceRegistryErrors(), [])
  assert.doesNotThrow(() => assertReferenceRegistry())
  assert.equal(TOOL_NAMES.length, 52)
  assert.equal(new Set(TOOL_NAMES).size, 52)
  assert.equal(PROGRAMME_SLUGS.length, 36)
  assert.equal(USER_HELP_PROGRAMME_SLUGS.length, 23)
  assert.equal(ALL_PROGRAMME_SLUGS.length, 59)
  assert.deepEqual(
    Object.values(REFERENCE_TOOLS).map((tools) => tools.length),
    EXPECTED_REFERENCE_COUNTS,
  )
  assert.deepEqual(EXPECTED_REFERENCE_COUNTS, [7, 4, 10, 4, 7, 5, 5, 10])
  assert.equal(new Set(PROGRAMME_SLUGS).size, 36)
  assert.equal(new Set(ALL_PROGRAMME_SLUGS).size, 59)
  const referenceGroup = PROGRAMME_GROUPS.find((group) => group.label === 'MCP tool reference')
  assert.deepEqual(referenceGroup.slugs, Object.keys(REFERENCE_TOOLS))
  for (const tool of TOOL_NAMES) assert.match(tool, /^[a-z][a-z0-9_]*$/)
})

test('a valid fixture passes in default mode, including planned programme links', async () => {
  const root = makeFixture()
  const result = await validateDocs(root)
  assert.deepEqual(result.errors, [])
  assert.equal(result.stats.articles, 3)
  assert.equal(result.stats.sidebarItems, 3)
  assert.equal(result.stats.jsonFences, 1)
})

test('a link to a missing article fails with its file and line', async () => {
  const root = makeFixture()
  const line = 5
  write(
    root,
    'src/content/docs/devices/one.mdx',
    ['---', 'title: One', 'description: A valid one-sentence description.', 'roles:', '  - Everyone', '---', '', 'A [broken link](/devices/gone/).', ''].join('\n'),
  )
  // The broken link is on line 8 of the file.
  const result = await validateDocs(root)
  const error = result.errors.find((item) => item.includes('/devices/gone/'))
  assert.ok(error, result.errors.join('\n'))
  assert.match(error, /^src\/content\/docs\/devices\/one\.mdx:8: /)
  void line
})

test('a link to an article slug without a trailing slash fails', async () => {
  const root = makeFixture()
  write(root, 'src/content/docs/devices/one.mdx', article('See [one](/devices/one).'))
  const result = await validateDocs(root)
  assert.ok(result.errors.some((error) => error.includes('must end with /')))
})

test('links to existing public assets pass and missing ones fail', async () => {
  const root = makeFixture()
  write(root, 'src/content/docs/devices/one.mdx', article('See [robots](/robots.txt) and [missing](/images/missing.png).'))
  const result = await validateDocs(root)
  assert.ok(result.errors.some((error) => error.includes('/images/missing.png')))
  assert.ok(!result.errors.some((error) => error.includes('/robots.txt')))
})

test('an article missing from the sidebar fails, and a sidebar entry without a file fails', async () => {
  const root = makeFixture()
  write(root, 'src/content/docs/devices/two.mdx', article(validBody))
  write(
    root,
    'src/sidebar.mjs',
    sidebarSource([
      { label: 'Devices', slugs: ['devices/one', 'devices/three'] },
      { label: 'Footage', slugs: ['footage/one'] },
      { label: 'Fleet and access', slugs: ['fleet-and-access/one'] },
    ]),
  )
  const result = await validateDocs(root)
  assert.ok(result.errors.some((error) => error.includes('devices/two.mdx') && error.includes('not listed in src/sidebar.mjs')))
  assert.ok(result.errors.some((error) => error.includes('devices/three') && error.includes('does not exist')))
})

test('frontmatter problems fail: missing title, bad roles, bad date and one-sentence description', async () => {
  const root = makeFixture()
  write(
    root,
    'src/content/docs/devices/one.mdx',
    [
      '---',
      'title: ""',
      'description: Two sentences. Here is the second.',
      'roles:',
      '  - Admin',
      'lastChecked: 2026-02-30',
      'earlyAccess: sometimes',
      '---',
      '',
      'Body.',
      '',
    ].join('\n'),
  )
  const result = await validateDocs(root)
  const joined = result.errors.join('\n')
  assert.match(joined, /non-empty title/)
  assert.match(joined, /one non-empty sentence/)
  assert.match(joined, /role "Admin" is not one of/)
  assert.match(joined, /lastChecked "2026-02-30" is not a real YYYY-MM-DD date/)
  assert.match(joined, /earlyAccess must be true or false/)
})

test('a malformed json code fence fails while other fences are unaffected', async () => {
  const root = makeFixture()
  write(
    root,
    'src/content/docs/devices/one.mdx',
    article(['```json', '{ "ok": }', '```', '', '```js', '{ not json }', '```'].join('\n')),
  )
  const result = await validateDocs(root)
  const error = result.errors.find((item) => item.includes('invalid JSON'))
  assert.ok(error, result.errors.join('\n'))
  assert.match(error, /^src\/content\/docs\/devices\/one\.mdx:9: /)
  assert.ok(!result.errors.some((item) => item.includes('not json')))
})

test('an unclosed json code fence fails', async () => {
  const root = makeFixture()
  write(root, 'src/content/docs/devices/one.mdx', article(['```json', '{ "ok": true }'].join('\n')))
  const result = await validateDocs(root)
  assert.ok(result.errors.some((error) => error.includes('JSON code fence is not closed')))
})

test('a reference page missing a tool heading or repeating one fails', async () => {
  const root = makeFixture()
  const slug = 'mcp-reference/manage-units'
  write(
    root,
    'src/sidebar.mjs',
    sidebarSource([
      { label: 'Devices', slugs: ['devices/one'] },
      { label: 'Footage', slugs: ['footage/one'] },
      { label: 'Fleet and access', slugs: ['fleet-and-access/one'] },
      { label: 'MCP tool reference', slugs: [slug] },
    ]),
  )
  write(
    root,
    `src/content/docs/${slug}.mdx`,
    article(
      [
        'In prose, `import_units` is mentioned but has no heading.',
        '',
        '### `add_unit`',
        '',
        'Adds a unit.',
        '',
        '### `update_unit`',
        '',
        'Updates a unit.',
        '',
        '### `update_unit`',
        '',
        'Repeated heading.',
        '',
      ].join('\n'),
    ),
  )
  const result = await validateDocs(root)
  const joined = result.errors.join('\n')
  assert.match(joined, /assigned tool `import_units` has no heading/)
  assert.match(joined, /assigned tool `remove_unit` has no heading/)
  assert.match(joined, /assigned tool `update_unit` has 2 headings/)
  assert.ok(!joined.includes('assigned tool `add_unit`'))
})

test('a reference page that does not exist yet is not an error in default mode', async () => {
  const root = makeFixture()
  const result = await validateDocs(root)
  assert.ok(!result.errors.some((error) => error.includes('mcp-reference/')))
})

test('leaked secrets fail; placeholders and allowlisted lines pass', async () => {
  const root = makeFixture()
  write(
    root,
    'src/content/docs/devices/one.mdx',
    article(
      [
        'A real-looking key fsk_live_abcdefghijklmnop sits in prose.',
        'A webhook secret whsec_abcdefghijklmnop1234 sits in prose.',
        '',
        'Placeholders fsk_…, fsk_example, whsec_…, fsk_xxx and ${ROUTLY_KEY} are fine.',
        '',
        '<!-- validate-docs-allow-secrets: fixture value -->',
        'fsk_test_allowlisted_1234567890',
        '',
      ].join('\n'),
    ),
  )
  const result = await validateDocs(root)
  const secretErrors = result.errors.filter((error) => error.includes('possible secret'))
  assert.equal(secretErrors.length, 2, secretErrors.join('\n'))
  assert.match(secretErrors[0], /^src\/content\/docs\/devices\/one\.mdx:9: /)
  assert.match(secretErrors[0], /fsk_live_abcdefghijklmnop/)
  assert.match(secretErrors[1], /whsec_abcdefghijklmnop1234/)
  assert.ok(!secretErrors.some((error) => error.includes('fsk_test_allowlisted')))
  assert.ok(!secretErrors.some((error) => error.includes('example')))
})

test('a Screenshot pointing at a missing asset fails and an existing import passes', async () => {
  const root = makeFixture()
  write(root, 'src/assets/articles/present.png', 'png')
  write(
    root,
    'src/content/docs/devices/one.mdx',
    article(
      [
        "import Screenshot from '../../../components/Screenshot.astro';",
        "import present from '../../../assets/articles/present.png';",
        "import missing from '../../../assets/articles/missing.png';",
        '',
        '<Screenshot src={present} alt="Present" caption="Present." />',
        '<Screenshot src={missing} alt="Missing" caption="Missing." />',
        '<Screenshot alt="No source" caption="No source." />',
        '',
        '![A missing public image](/images/missing.png)',
        '![A present public image](/images/present.png)',
        '',
      ].join('\n'),
    ),
  )
  const result = await validateDocs(root)
  const joined = result.errors.join('\n')
  assert.match(joined, /imported asset \.\.\/\.\.\/\.\.\/assets\/articles\/missing\.png does not exist/)
  assert.ok(!joined.includes("present.png does not exist"))
  assert.match(joined, /<Screenshot> has no src/)
  assert.match(joined, /image \/images\/missing\.png does not exist under public\//)
  assert.ok(!joined.includes('/images/present.png'))
})

/** Generates a complete programme site: every planned page, sidebar group, home link and README row. */
function makeFullFixture() {
  const root = mkdtempSync(join(tmpdir(), 'routly-validate-full-'))
  roots.push(root)
  const groups = fullSidebarGroups()
  write(root, 'src/sidebar.mjs', sidebarSource(groups))
  const allSlugs = groups.flatMap((group) => group.slugs)
  for (const slug of allSlugs) {
    let body = 'A generated article body.'
    if (REFERENCE_TOOLS[slug]) {
      body = REFERENCE_TOOLS[slug].map((tool) => `### \`${tool}\`\n\nWhat \`${tool}\` does.`).join('\n\n')
    }
    write(root, `src/content/docs/${slug}.mdx`, article(body, { title: slug.split('/').pop() }))
  }
  write(
    root,
    'src/content/docs/index.mdx',
    [
      '---',
      'title: Routly Help',
      'description: Step-by-step help for Routly.',
      '---',
      '',
      ...allSlugs.map((slug) => `<a href="/${slug}/">${slug}</a>`),
      '',
    ].join('\n'),
  )
  write(
    root,
    'README.md',
    [
      '# Routly Help',
      '',
      '## Articles',
      '',
      ...allSlugs.map((slug) => `| [${slug}](https://docs.routly.app/${slug}/) | What it covers | Everyone |`),
      '',
      '## Licence',
      '',
    ].join('\n'),
  )
  return { root, allSlugs }
}

test('full mode fails clearly on an incomplete site', async () => {
  const root = makeFixture()
  const result = await validateDocs(root, { full: true })
  assert.ok(result.errors.length > 0)
  assert.ok(result.errors.every((error) => error.startsWith('full:') || /not listed|does not exist/.test(error)))
  const joined = result.errors.join('\n')
  assert.match(joined, /full: sidebar groups must be/)
  assert.match(joined, /full: planned article agents-and-api\/connect-agents is missing/)
  assert.match(joined, /full: README\.md/)
})

test('full mode passes when every planned article, sidebar group, home link and README row is present', async () => {
  const { root } = makeFullFixture()
  const result = await validateDocs(root, { full: true })
  assert.deepEqual(result.errors, [])
  assert.equal(result.stats.articles, 62)
  assert.equal(result.stats.toolHeadings, 52)
})

test('full mode rejects a public promise of /docs/agent-access', async () => {
  const { root, allSlugs } = makeFullFixture()
  write(
    root,
    'src/content/docs/index.mdx',
    [
      '---',
      'title: Routly Help',
      'description: Step-by-step help for Routly.',
      '---',
      '',
      ...allSlugs.map((slug) => `<a href="/${slug}/">${slug}</a>`),
      'See /docs/agent-access for agents.',
      '',
    ].join('\n'),
  )
  const result = await validateDocs(root, { full: true })
  assert.ok(result.errors.some((error) => error.includes('/docs/agent-access')))
  assert.ok(EXCLUDED_PROGRAMME_SLUGS.every((slug) => ALL_PROGRAMME_SLUGS.includes(slug)))
  assert.equal(EXPECTED_SIDEBAR_GROUPS.length, 12)
})

test('default mode allows a planned programme article that is not in the sidebar yet', async () => {
  const root = makeFixture()
  write(root, 'src/content/docs/agents-and-api/connect-agents.mdx', article(validBody))
  const result = await validateDocs(root)
  assert.deepEqual(result.errors, [])
  assert.equal(result.stats.articles, 4)
})

test('default mode allows a user-help article and link before their sidebar entry exists', async () => {
  const root = makeFixture()
  write(
    root,
    'src/content/docs/alerts-and-zones/create-an-alert.mdx',
    article('See [the migration guide](/devices/switch-to-routly/) and [one](/devices/one/).'),
  )
  const result = await validateDocs(root)
  assert.deepEqual(result.errors, [])
  assert.equal(result.stats.articles, 4)
})

test('full mode requires a planned programme article in the sidebar; default mode defers its entry', async () => {
  const { root } = makeFullFixture()
  const groups = fullSidebarGroups().map((group) => ({
    ...group,
    slugs: group.slugs.filter((slug) => slug !== 'agents-and-api/faq'),
  }))
  write(root, 'src/sidebar.mjs', sidebarSource(groups))

  const defaultResult = await validateDocs(root)
  assert.deepEqual(defaultResult.errors, [])

  const fullResult = await validateDocs(root, { full: true })
  assert.ok(
    fullResult.errors.some(
      (error) => error.includes('agents-and-api/faq') && error.includes('is not listed in src/sidebar.mjs'),
    ),
    fullResult.errors.join('\n'),
  )
})

test('full mode checks the planned sidebar labels for user-help articles', async () => {
  const { root } = makeFullFixture()
  write(
    root,
    'src/sidebar.mjs',
    sidebarSource(fullSidebarGroups()).replace('Create an alert', 'Wrong alert label'),
  )
  const result = await validateDocs(root, { full: true })
  assert.ok(
    result.errors.some(
      (error) => error.includes('sidebar label for alerts-and-zones/create-an-alert') && error.includes('Wrong alert label'),
    ),
    result.errors.join('\n'),
  )
})

test('frontmatter needs lastChecked on every article', async () => {
  const root = makeFixture()
  write(
    root,
    'src/content/docs/devices/one.mdx',
    [
      '---',
      'title: One',
      'description: A valid one-sentence description.',
      'roles:',
      '  - Everyone',
      '---',
      '',
      'A body with a [link](/devices/one/).',
      '',
    ].join('\n'),
  )
  const result = await validateDocs(root)
  const error = result.errors.find((item) => item.includes('frontmatter needs lastChecked'))
  assert.ok(error, result.errors.join('\n'))
  assert.match(error, /^src\/content\/docs\/devices\/one\.mdx: /)
})

test('relative inline and reference-style article links are rejected', async () => {
  const root = makeFixture()
  write(
    root,
    'src/content/docs/devices/one.mdx',
    article(
      [
        'See [a relative page](../footage/one/) and [a dot relative page](./other/).',
        '',
        '[ref]: ../devices/two/',
        '[good]: /footage/one/',
        '',
      ].join('\n'),
    ),
  )
  const result = await validateDocs(root)
  const relativeErrors = result.errors.filter((error) => error.includes('must be root-relative'))
  assert.equal(relativeErrors.length, 3, result.errors.join('\n'))
  assert.ok(relativeErrors.some((error) => error.includes('../footage/one/')))
  assert.ok(relativeErrors.some((error) => error.includes('./other/')))
  assert.ok(relativeErrors.some((error) => error.includes('../devices/two/')))
  assert.ok(relativeErrors.every((error) => /^src\/content\/docs\/devices\/one\.mdx:/.test(error)))
  assert.ok(!result.errors.some((error) => error.includes('link /footage/one/')))
})

test('root-relative reference-style definitions are checked as links', async () => {
  const root = makeFixture()
  write(
    root,
    'src/content/docs/devices/one.mdx',
    article(
      [
        'See [one][good], [the site][web] and [home][root].',
        '',
        '[good]: /footage/one/',
        '[web]: https://example.com/two/',
        '[root]: /',
        '[missing]: /devices/gone/',
        '',
      ].join('\n'),
    ),
  )
  const result = await validateDocs(root)
  assert.equal(result.errors.length, 1, result.errors.join('\n'))
  assert.match(result.errors[0], /link \/devices\/gone\/ does not resolve to an existing article or a file under public\//)
})

test('valid json fences nested in blockquotes, list steps and both pass', async () => {
  const root = makeFixture()
  write(
    root,
    'src/content/docs/devices/one.mdx',
    article(
      [
        '> ```json',
        '> { "in": "blockquote" }',
        '> ```',
        '',
        '1. Open the page.',
        '',
        '    ```json',
        '    { "in": "four-space step" }',
        '    ```',
        '',
        '> 1. Quoted step.',
        '>',
        '>    ```json',
        '>    {',
        '>      "in": "quoted step"',
        '>    }',
        '>    ```',
        '',
        '> > ```json',
        '> > { "in": "nested blockquote" }',
        '> > ```',
        '',
        '```json',
        '{ "at": "top level" }',
        '```',
        '',
      ].join('\n'),
    ),
  )
  const result = await validateDocs(root)
  assert.deepEqual(result.errors, [])
  assert.equal(result.stats.jsonFences, 5)
})

test('malformed json fails when nested in a blockquote, a four-space list step or both', async () => {
  const root = makeFixture()
  write(
    root,
    'src/content/docs/devices/one.mdx',
    article(
      [
        '> ```json',
        '> { "bad": }',
        '> ```',
        '',
        '1. Open the page.',
        '',
        '    ```json',
        '    { "bad": }',
        '    ```',
        '',
        '> 1. Quoted step.',
        '>',
        '>    ```json',
        '>    { "bad": }',
        '>    ```',
        '',
      ].join('\n'),
    ),
  )
  const result = await validateDocs(root)
  assert.equal(result.stats.jsonFences, 3, result.errors.join('\n'))
  const jsonErrors = result.errors.filter((error) => error.includes('invalid JSON in json code fence'))
  assert.equal(jsonErrors.length, 3, result.errors.join('\n'))
  assert.ok(jsonErrors.some((error) => /^src\/content\/docs\/devices\/one\.mdx:9:/.test(error)))
  assert.ok(jsonErrors.some((error) => /^src\/content\/docs\/devices\/one\.mdx:15:/.test(error)))
  assert.ok(jsonErrors.some((error) => /^src\/content\/docs\/devices\/one\.mdx:21:/.test(error)))
})

test('an unclosed json fence inside a list step fails', async () => {
  const root = makeFixture()
  write(
    root,
    'src/content/docs/devices/one.mdx',
    article(['1. Open the page.', '', '    ```json', '    { "ok": true }'].join('\n')),
  )
  const result = await validateDocs(root)
  assert.ok(result.errors.some((error) => error.includes('JSON code fence is not closed')))
})
