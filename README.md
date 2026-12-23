<p align="center">
  <a href="https://docs.routly.app/"><img src="src/assets/logo.svg" alt="Routly" height="48"></a>
</p>

<h1 align="center">Routly Help</h1>

<p align="center">
  Step-by-step help for <a href="https://routly.app/">Routly</a>, the fleet platform for GPS tracking and dash-cam video.<br>
  Read it at <strong><a href="https://docs.routly.app/">docs.routly.app</a></strong>.
</p>

<p align="center">
  <a href="https://docs.routly.app/"><img alt="Site" src="https://img.shields.io/badge/site-docs.routly.app-2563eb"></a>
  <a href="LICENSE"><img alt="Articles: CC BY 4.0" src="https://img.shields.io/badge/articles-CC%20BY%204.0-16a34a"></a>
  <a href="LICENSE-CODE"><img alt="Code: MIT" src="https://img.shields.io/badge/code-MIT-16a34a"></a>
  <a href="https://starlight.astro.build/"><img alt="Built with Starlight" src="https://img.shields.io/badge/built%20with-Starlight-7c3aed"></a>
</p>

Routly Help explains how to connect JT/T 808 and Streamax N9M dash cams and Teltonika GPS trackers to
Routly, find and share video of an incident, download tachograph files remotely, and run fleets for your
own customers under your brand. Each article is one task, written against the live product and dated
when it was last checked. The platform itself is open source at
[assettrackhq/routly](https://github.com/assettrackhq/routly).

## Articles

### Devices

| Article | What it covers | For |
| --- | --- | --- |
| [Connect your first camera](https://docs.routly.app/devices/connect-your-first-camera/) | Add a JT/T 808 or Streamax N9M camera, point it at the Host and Port shown, and check that it is online. | Integrator |
| [Connect a Teltonika tracker](https://docs.routly.app/devices/connect-a-teltonika-tracker/) | Add a Teltonika tracker and check that it sends its first position. | Integrator |
| [Why is my device offline?](https://docs.routly.app/devices/why-is-my-device-offline/) | Work out why a camera or tracker stopped reporting, and get it back online. | Integrator, Dispatcher |
| [Move your cameras from CMSV6](https://docs.routly.app/devices/move-from-cmsv6/) | Point one camera at a second server while CMSV6 keeps working, then move the rest one vehicle at a time. | Integrator |

### Footage

| Article | What it covers | For |
| --- | --- | --- |
| [Find an incident and get the clip](https://docs.routly.app/footage/find-an-incident-and-get-the-clip/) | Find a vehicle's footage at the right moment in Playback, then download the clip or request it from the camera's card. | Dispatcher |
| [Watch live video and pull footage from the SD card](https://docs.routly.app/footage/watch-live-video-and-pull-sd-card-footage/) | Watch a camera live, record the live picture, and pull a chosen time window from the SD card. | Dispatcher |
| [Share a clip safely](https://docs.routly.app/footage/share-a-clip-safely/) | Create a password-protected link to one clip, limit how long it lasts, see who opened it and stop it. | Dispatcher |
| [Keep footage longer and lock a clip](https://docs.routly.app/footage/keep-and-lock-footage/) | Change how long cloud clips are kept, and lock a clip so retention keeps it. | Dispatcher, Integrator |

### Fleet and access

| Article | What it covers | For |
| --- | --- | --- |
| [Roles and access](https://docs.routly.app/fleet-and-access/roles-and-access/) | Choose an Owner, Operator or Viewer for each person, invite people, and turn two-step verification on or off. | Everyone |
| [Set up a customer fleet under your brand](https://docs.routly.app/fleet-and-access/set-up-a-customer-fleet/) | Create a customer fleet, apply your brand and add its units and people. | Integrator |
| [Trips and reports](https://docs.routly.app/fleet-and-access/trips-and-reports/) | Build a trip report, read each column, save it to run again, export it and open a trip on the map. | Dispatcher |
| [Download tachograph files](https://docs.routly.app/fleet-and-access/download-tachograph-files/) | Collect driver card and vehicle unit files without visiting the vehicle, check them and export the originals. Early access. | Dispatcher |

## For AI assistants and agents

- [`llms.txt`](https://docs.routly.app/llms.txt) lists every article with a one-line summary.
- Every article is also plain Markdown: add `index.md` to its URL, or request the page with
  `Accept: text/markdown`.
- `robots.txt` allows search, answers built from the articles, and training.

## Working on the site

The site is [Astro](https://astro.build/) with [Starlight](https://starlight.astro.build/). Pushes to `main`
deploy to docs.routly.app through Cloudflare Pages.

- `pnpm install` installs dependencies.
- `pnpm dev` starts the local development server.
- `pnpm build` builds the site into `dist/` and writes the Markdown copy of each page.
- `pnpm preview` serves the production build.
- `pnpm check` runs Astro and TypeScript checks; `pnpm test` tests the Markdown conversion.

### Adding an article

Create an `.mdx` file under `src/content/docs/<group>/`, for example
`src/content/docs/devices/new-article.mdx`, with this frontmatter:

```yaml
---
title: Article title
description: One sentence on what the reader will have done by the end.
roles:
  - Integrator
---
```

`roles` takes `Integrator`, `Dispatcher` or `Everyone`. `lastChecked` is an optional date. `earlyAccess`
defaults to `false`; set it to `true` for articles that need the early access badge. Add the article to its
group in `src/sidebar.mjs` so it shows in the menu and in `llms.txt`, and to the table above.

## Licence

Copyright 2026 Asset Track LLC.

- Articles and images: [CC BY 4.0](LICENSE).
- Site code and code samples: [MIT](LICENSE-CODE).
- The Routly name and logo are not covered by either licence.
