# Routly Help

User help site for Routly, built with Astro and Starlight.

## Commands

- `pnpm install` installs dependencies.
- `pnpm dev` starts the local development server.
- `pnpm build` builds the production site into `dist/`.
- `pnpm preview` serves the production build.
- `pnpm check` runs Astro and TypeScript checks.

## Adding an article

Create an `.mdx` file under `src/content/docs/<group>/`, for example
`src/content/docs/devices/new-article.mdx`. Add the required frontmatter:

```yaml
---
title: Article title
roles:
  - Integrator
---
```

`lastChecked` is an optional date. `earlyAccess` defaults to `false`; set it to
`true` for articles that need the early access badge. Add the article to the
matching group in `astro.config.mjs` so it appears in the sidebar.

## Licence

Copyright 2026 Asset Track LLC.

- Articles and images: [CC BY 4.0](LICENSE).
- Site code and code samples: [MIT](LICENSE-CODE).
- The Routly name and logo are not covered by either licence.
