# Aperture

**English** | [العربية](README.ar.md)

[![CI](https://github.com/Sifr-Dev/Aperture/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/Sifr-Dev/Aperture/actions/workflows/ci.yml)
[![Nuxt 4](https://img.shields.io/badge/Nuxt-4-00DC82)](https://nuxt.com)
[![License: MIT](https://img.shields.io/badge/license-MIT-ECEAE4)](./LICENSE)

A fast, keyboard-first index of a curated engineering catalogue (27 entries
today). Search, filters and sort live in the URL, so every view is a link that
survives reload and back and forward. Pages are rendered on the server.

It shows curated metadata only. It is not a project tracker and shows no live
data about the projects it lists.

Requires Node 22 or newer and Bun 1.4. Built with Nuxt 4.

## What it is

Aperture is a Nuxt 4 application over a local, validated JSON catalogue. The
index and the detail routes are rendered on the server; search, discipline and
status filters, and sort order live in the URL, so a filtered index is a real
deep link that survives reload, hydration and browser back/forward.

## Current capabilities

- **Server rendering.** `/` and `/projects/[slug]` return the filtered content in the first HTML response.
- **Validated local dataset.** `server/data/projects.json` is checked at import time (unique slugs, known disciplines and statuses, plate range, dates). A malformed dataset fails instead of shipping an empty index.
- **URL-state search and filters.** `q`, `discipline`, `status` and `sort` are parsed, canonicalised and bounded; unknown values are discarded, and a facet click during the search debounce keeps the typed query.
- **Deep links, back/forward, sort.** Facet changes push history, typing replaces the current entry, and back/forward restore the controls and the result list.
- **Detail pages.** Each of the 27 entries has a stable `/projects/<slug>` route with fact sheet, generated plate, adjacent-entry pager, JSON-LD, and a back link that preserves the originating filter set.
- **Accessibility.** Landmarks, one `h1` per page, skip link, visible focus rings, labelled search/facets/sort, live result count, focus moved to the new `h1` after client navigation, and `prefers-reduced-motion` handling. Axe runs against `/`, `/method`, `/projects/phantom` and the 404 page with the WCAG 2.0/2.1 A+AA rule sets; a keyboard-only test drives search, filtering, opening an entry and returning. A dedicated reduced-motion spec emulates the preference before the first navigation and asserts that every element's computed transition and animation duration is at most 0.001 s, that `scroll-behavior` is `auto`, and that the skip link and client navigation still work.
- **Responsive layout.** The index rows collapse to one column, the filter controls go full width, and the detail fact sheet and pager stack at phone widths. Tested at 1280×900, 390×844, 844×390 and the Pixel 7 profile; a 200% zoom check asserts no horizontal scrolling, and a mobile spec asserts that every visible interactive target is at least 24×24 CSS px (WCAG 2.2 SC 2.5.8).
- **404 handling.** Unknown slugs and routes return HTTP 404 with an error page that stays inside the site layout, at desktop and phone widths.
- **Enforced lab performance budget.** `bun run perf` measures LCP and CLS on the production build and exits non-zero above 2500 ms / 0.1.
- **CI.** Install, lint, typecheck, unit tests, build, Playwright E2E with axe, and the performance budget run on GitHub Actions.

## Install

From source:

```sh
git clone https://github.com/Sifr-Dev/Aperture.git
cd Aperture
bun install
```

## Quick start

```sh
bun run dev            # http://localhost:3000
bun run build          # production SSR build in .output/
bun run preview        # serve the production build
```

Verification commands:

```sh
bun run lint
bun run typecheck
bun run test                 # Vitest unit tests
bun run build
bun run test:e2e             # Playwright + axe, builds first if needed
bun run perf                 # lab LCP/CLS budget
bun run verify               # lint, typecheck, unit, build, perf, e2e
```

## Verification

| Command | Result |
| --- | --- |
| `bun run lint` | pass, 0 problems |
| `bun run typecheck` | pass (`nuxt typecheck`, strict + `noUncheckedIndexedAccess`) |
| `bun run test` | **33 passed** in 2 files (`catalogue.spec.ts` 21, `contrast.spec.ts` 12) |
| `bun run build` | pass; client 259.08 kB (94.07 kB gzip), server 131.56 kB |
| `bun run test:e2e` | **70 passed** — 33 scenarios in both desktop Chromium 1280×900 and Pixel 7 emulation, plus 4 mobile-only layout scenarios (390×844, 844×390) |
| `bun run perf` | **PASS** — LCP median **48 ms** (48–64), CLS median **0** |
| `PERF_CPU_THROTTLE=4 bun run perf` | **PASS** — LCP median **132 ms** (132–136), CLS median **0** |

The E2E suite covers six spec files: `home`, `detail`, `accessibility`, `keyboard`, `reduced-motion` and `mobile`. Axe is run with `wcag2a`, `wcag2aa`, `wcag21a` and `wcag21aa`.

## Performance

Measurements from `scripts/perf-budget.mjs` on one Linux machine. They are lab numbers, not field data.

- **Hardware:** AMD Ryzen 7 7435HS, 16 threads, 15.4 GiB RAM, Linux x86_64.
- **Workload:** production build (`.output/server/index.mjs`) served on loopback; `/` loaded in headless Chromium at 1280×900; one discarded warm-up plus five measured samples in a fresh browser context each.
- **Method:** LCP from buffered `largest-contentful-paint` entries observed before navigation; CLS from `layout-shift` entries with `hadRecentInput === false`; 1.5 s settle after `load`. One run without throttling, one run with Chrome DevTools CPU throttling at 4×. Network is not throttled in either run.
- **Results:**

| Run | LCP median (min–max) | CLS median (max) | FCP median | TTFB median |
| --- | --- | --- | --- | --- |
| No throttling | **48 ms** (48–64) | **0** (0) | 48 ms | 7.7 ms |
| CPU 4× | **132 ms** (132–136) | **0** (0) | 132 ms | 7.9 ms |

The LCP element in both runs is the page `h1`. The budget is enforced on the median of five samples: `LCP > 2500 ms` or `CLS > 0.1` fails the script and CI.

**Limitations:** these are single-machine lab numbers. There is no field RUM, no CrUX comparison, no Lighthouse score and no throttled network profile. Desktop headless Chromium is not a real phone; the Pixel 7 project emulates a viewport and user agent, not hardware. INP/TBT are not measured. Fonts are self-hosted, so results depend on local disk and loopback latency rather than a CDN.

## Architecture

```
app/
  pages/index.vue              index: SSR fetch, filters, results
  pages/projects/[slug].vue    detail: facts, plate, pager, JSON-LD
  pages/method.vue             method and scope notes
  components/                  header, footer, controls, row, plate
  composables/                 API client, URL-state binding
  plugins/focus.client.ts      post-navigation focus + hydration marker
  assets/css/main.css          tokens import, layout, responsive rules
server/
  api/projects*.get.ts         JSON endpoints used by SSR and the client
  data/projects.json           the only dataset
  utils/dataset.ts             validated singleton
shared/
  types/project.ts             domain types and defaults
  utils/catalogue.ts           parse/build query, filter, sort, facets, validation
  design-tokens.css            palette, type, spacing, motion, reduced motion
tests/
  unit/                        catalogue logic + WCAG contrast maths
  e2e/                         Playwright: index, detail, a11y, keyboard, reduced motion, mobile
scripts/
  perf-budget.mjs              production server + Chromium LCP/CLS budget
  ensure-build.mjs             builds on demand for Playwright's webServer
```

Search is a literal, case-insensitive token match across name, reference, role, summary, description, stack, disciplines, status and year. Facet counts are contextual: each group is counted with the other groups applied.

## Limitations

- **Angular not implemented.** This repository contains one application. A second framework build was deliberately not scaffolded, because shipping an untested shell would be a claim without evidence. The `method` page says the same.
- Catalogue entries are hand-curated metadata; there is no upstream API, database, CMS or authoring interface.
- The dataset is compiled into the server bundle. Editing it requires a rebuild.
- E2E runs Chromium only (desktop and Pixel 7 emulation); Firefox and WebKit are not in the matrix, and no physical mobile device was used. The mobile spec pins a 390×844 viewport (and 844×390 landscape) inside the emulated project; it does not exercise touch hardware, iOS Safari or Android Chrome on a real device.
- Axe catches automated WCAG failures only. Manual screen-reader testing was not performed. Target size (WCAG 2.2 SC 2.5.8) is asserted from computed geometry at 390 px, not audited by axe.
- Lab LCP/CLS numbers are specific to the machine and loopback setup listed above. They are not field data, and the script does not measure INP.
- Not deployed. The repository contains the application and its CI; no public hosting is configured.
- The generated plates are SVG studies derived from a deterministic seed, not depictions of the projects.

## What it does not do

- Content authoring or a CMS sync path.
- RSS/Atom feed and per-discipline landing pages.
- Field RUM (web-vitals beacon) and a comparison against CrUX.
- Firefox/WebKit E2E projects and real-device testing.
- A second framework build with its own test suite.

## License

MIT — see [LICENSE](./LICENSE). Copyright 2026 Mohamed Salahy.
