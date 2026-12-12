<p align="center"><img src="assets/brand/product.svg" alt="Aperture" width="64" height="64"></p>

# Aperture

**English** | [العربية](README.ar.md)

[![CI](https://github.com/Sifr-Dev/Aperture/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/Sifr-Dev/Aperture/actions/workflows/ci.yml)
[![Nuxt 4](https://img.shields.io/badge/Nuxt-4-00DC82)](https://nuxt.com)
[![License: MIT](https://img.shields.io/badge/license-MIT-ECEAE4)](./LICENSE)

Aperture is a server-rendered, keyboard-first index of a curated engineering
catalogue. Search, discipline and status filters, and sort order live in the
URL, so every view is a link that survives reload and browser back and forward.

It is a standalone demonstration of the pattern, not the Sifr portfolio. It
ships no CMS, no database and no live data about the projects it lists.

Requires Node 22 or newer and Bun 1.4. Built with Nuxt 4.

## What it demonstrates

**URL as state.** Four query keys describe the whole index: `q`, `discipline`,
`status` and `sort`. Values are parsed, bounded and canonicalised before use.
Unknown keys and invalid facet values are discarded, defaults are omitted, and
the bare `/` route is the unfiltered index. A filtered view is a real deep link.

**Server rendering.** `/` and `/projects/[slug]` return the filtered result in
the first HTML response. The same URL is read again after hydration, so the
client and the server describe the same view. The client does not fetch the
catalogue again on first load.

**Keyboard navigation.** The skip link is the first tab stop. `/` focuses the
search field. Facets are native checkboxes, sort is a native select, and every
entry is a single link with a visible focus ring. After a client-side route
change, focus moves to the new `h1`; a live region announces the page.

**Validated data.** The catalogue is one JSON document. A schema check runs at
import time and rejects duplicate slugs, unknown facets, invalid dates and
out-of-range plates. Facet counts and the result total are derived from the
dataset, never typed into prose.

**Enforced checks.** Lint, typecheck, unit tests, a production build, Playwright
with axe and a lab performance budget run in CI. The commands fail when the
properties above regress.

## Quick start

These are the commands used for the verification below:

```sh
bun install --frozen-lockfile
bun run build
PORT=3300 HOST=127.0.0.1 node .output/server/index.mjs
```

The server listens on `http://127.0.0.1:3300`. For development, `bun run dev`
starts Nuxt on port 3000.

Verification commands:

```sh
bun run lint
bun run typecheck
bun run test
bun run build
bun run test:e2e
bun run perf
```

## Rendered response

The production server returned HTTP 200 and 53,134 bytes for `/` to `curl`.
No JavaScript ran. The response already contains the hero, the count and all
catalogue rows. HTML excerpt with line breaks added for readability:

```html
<h2 id="results-heading" class="results__count"><strong>27 entries</strong><!----></h2>
<p id="results-live" class="sr-only" role="status" aria-live="polite" aria-atomic="true">27 entries<!----></p>
<p class="results__hint" aria-hidden="true">Ordered by recent cycle</p>
</div>
<ol class="entry-list" aria-label="Catalogue entries"><!--[-->
  <li class="entry">
    <span class="entry__ref" aria-hidden="true">NEG-025</span>
    <div class="entry__body">
      <h2 id="entry-name-aegis" class="entry__name">Aegis</h2>
      <p class="entry__role">Authentication API</p>
      <p class="entry__summary">An authentication service with explicit session lifetimes, typed queries and revocable credentials.</p>
    </div>
    <div class="entry__side">
      <span class="status" data-status="active">Active</span>
      <div class="tags" aria-hidden="true"><!--[--><span class="tag">Go</span><span class="tag">PostgreSQL</span><!--]--></div>
      <span class="entry__year">2026</span>
    </div>
    <a href="/projects/aegis" data-entry="aegis" aria-label="Aegis · Authentication API" class="entry__link"><span class="sr-only">Open the Aegis catalogue entry</span></a>
  </li>
```

A filtered deep link is rendered on the server as well:

```sh
curl -s 'http://127.0.0.1:3300/?q=flac'
```

Condensed text extract of that response, with scripts, styles and repeated
live-region text removed:

```text
Aperture · Sifr engineering catalogue
Sifr workshop · engineering catalogue
Aperture
A working index of 27 projects: native systems, interfaces, infrastructure and research.
Entries 27
Updated 28 Nov 2026
Rendering Server-side
State In the URL
Search entries
Clear all
1 of 27 entries matching “flac”
NEG-004
Nocturne
Offline music player
An offline player with bit-exact FLAC decoding, LRC lyrics and crossfade, built for local libraries.
Active Zig FLAC 2025
```

The response contains one catalogue entry and no other entry. The filter was
applied by the server from the URL, not by client JavaScript.

## Catalogue

`server/data/projects.json` is the single source of catalogue content. Every
entry has a slug, name, reference, role, year, status, disciplines, stack,
summary, description, facts, note and plate number. `shared/utils/catalogue.ts`
validates the document; `server/utils/dataset.ts` parses it once per server
process; `/api/projects` and `/api/projects/[slug]` expose it to the pages.

The index hero, the result heading, the facet counts and the empty state are
computed from the parsed dataset. No README, metadata file or component
hard-codes the number of entries.

Editing the catalogue requires a rebuild because the JSON is bundled into the
server output. The full schema and render path are in
[docs/architecture.md](docs/architecture.md).

## Verification

Run on 2 December 2026 on the machine listed under Performance.

| Command | Result |
| --- | --- |
| `bun run lint` | pass, 0 problems |
| `bun run typecheck` | pass (`nuxt typecheck`, strict with `noUncheckedIndexedAccess`) |
| `bun run test` | 48 passed in 2 files (`catalogue` 21, `contrast` 27) |
| `bun run build` | pass; client 258.74 kB (93.99 kB gzip), server 131.50 kB |
| `bun run test:e2e` | 72 passed in 10.4 s |
| `bun run perf` | PASS; LCP median 68 ms (64-84), CLS median 0 |
| `PERF_CPU_THROTTLE=4 bun run perf` | PASS; LCP median 200 ms (188-204), CLS median 0 |

The E2E total is 34 scenarios in both desktop Chromium at 1280x900 and the
Pixel 7 profile, plus 4 phone-only layout scenarios pinned to 390x844 and
844x390. The six spec files cover the index, detail route, 404 route,
accessibility, keyboard flow, reduced motion and phone layout. Axe runs with
`wcag2a`, `wcag2aa`, `wcag21a` and `wcag21aa`.

Checks performed against the production server:

- `curl` returned the catalogue in the first response for `/` and for
  `/?q=flac`, with no client JavaScript.
- Tab order from a fresh document: skip link, wordmark, Index, Method, search
  field, Search button, five discipline checkboxes, three status checkboxes,
  sort select, then entry links.
- `/?q=storage&discipline=data&sort=name` returned the search text, the Data
  checkbox, the Name sort and 2 rows before and after a reload.

The keyboard suite also covers the `/` shortcut, Enter to open a result,
Shift+Tab to reach the back link, focus movement to the new `h1`, the skip link
and the focus ring.

## Performance

Measurements from `scripts/perf-budget.mjs` on one Linux machine. They are lab
numbers, not field data.

- **Hardware:** AMD Ryzen 7 7435HS, 16 threads, 15.4 GiB RAM, Linux x86_64.
- **Workload:** production build (`.output/server/index.mjs`) on loopback; `/`
  in headless Chromium at 1280x900; one discarded warm-up and five measured
  samples in a fresh context each.
- **Method:** LCP from buffered `largest-contentful-paint` entries observed
  before navigation; CLS from `layout-shift` entries with
  `hadRecentInput === false`; 1.5 s settle after `load`. One run without
  throttling and one with Chrome DevTools CPU throttling at 4x. Network is not
  throttled in either run.

| Run | LCP median (min-max) | CLS median (max) | FCP median | TTFB median |
| --- | --- | --- | --- | --- |
| No throttling | 68 ms (64-84) | 0 (0) | 68 ms | 8.5 ms |
| CPU 4x | 200 ms (188-204) | 0 (0) | 200 ms | 9.7 ms |

The LCP element in both runs is the page `h1`. The budget is enforced on the
median of five samples: `LCP > 2500 ms` or `CLS > 0.1` fails the script and CI.

These are single-machine lab numbers. There is no field RUM, CrUX comparison,
Lighthouse score, INP measurement or throttled network profile. Headless
Chromium is not a phone; the Pixel 7 project emulates a viewport and user agent,
not hardware. Fonts are self-hosted, so the result depends on local disk and
loopback latency rather than a CDN.

## What it is not

- It is not the Sifr portfolio. It duplicates the role of the SIFR site and
  exists as a demonstration of URL state, server rendering and keyboard
  navigation.
- It is not a CMS. There is no authoring interface, no database, no upstream
  API and no content sync.
- It does not track or report live state for the projects it lists. Entries are
  curated metadata.
- It is not deployed. No public host, domain or release pipeline is configured.
- It is not a general-purpose search engine. Search is a literal,
  case-insensitive token match with no stemming, ranking or typo tolerance.
- The generated plates are deterministic SVG studies, not depictions of the
  projects.

The complete boundary is in [docs/limits.md](docs/limits.md).

## Architecture

```
app/
  pages/index.vue              index: SSR fetch, filters, results
  pages/projects/[slug].vue    detail: facts, plate, pager, JSON-LD
  pages/method.vue             method and scope
  components/                  header, footer, controls, row, plate
  composables/                 API client, URL-state binding
  plugins/focus.client.ts      post-navigation focus and hydration marker
  assets/css/main.css          tokens import, layout, responsive rules
server/
  api/projects*.get.ts         JSON endpoints used by SSR and the client
  data/projects.json           the catalogue, and the only copy of it
  utils/dataset.ts             validated singleton
shared/
  types/project.ts             domain types and defaults
  utils/catalogue.ts           parse/build query, filter, sort, facets, validation
  design-tokens.css            v6 palette, Tektur/Fira Code type, spacing, motion
tests/
  unit/                        catalogue logic and WCAG contrast maths
  e2e/                         index, detail, a11y, keyboard, reduced motion, phone
scripts/
  perf-budget.mjs              production server and Chromium LCP/CLS budget
  ensure-build.mjs             builds on demand for Playwright
docs/
  architecture.md              routing, URL state, render path, accessibility
  limits.md                    data, verification and scope boundaries
  ar/
    architecture.md            Arabic edition of architecture.md
    limits.md                  Arabic edition of limits.md
```

Arabic editions of both documents live in [docs/ar/](docs/ar/):
[architecture](docs/ar/architecture.md) and [limits](docs/ar/limits.md).

<p align="center"><picture><source media="(prefers-color-scheme: light)" srcset="assets/brand/lockup-horizontal-light.svg"><img src="assets/brand/lockup-horizontal-dark.svg" alt="Sifr" width="240"></picture><br><sub><a href="https://sifr.is-a.dev/p/aperture/">Aperture</a> · part of <a href="https://sifr.is-a.dev">Sifr</a> · <a href="assets/brand/README.md">Brand assets</a></sub></p>

## License

MIT. See [LICENSE](./LICENSE). Copyright (c) 2026 Mohamed Salahy.
