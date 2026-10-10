# Architecture

**English** | [العربية](ar/architecture.md)

Aperture is a Nuxt 4 application with server-side rendering enabled. The
browser receives fully formed HTML for every route. JavaScript then hydrates the
same document and takes over client-side navigation.

## Catalogue data

`server/data/projects.json` is the single source of catalogue content. Nothing
else in the repository stores project records.

The document has two top-level fields:

- `updated`: an ISO date (`YYYY-MM-DD`) for the editorial pass.
- `projects`: an array of entries with `slug`, `name`, `reference`, `role`,
  `year`, `status`, `disciplines`, `stack`, `summary`, `description`, `facts`,
  `note` and `plate`.

`shared/types/project.ts` defines the domain types, the allowed disciplines
(`systems`, `interface`, `infrastructure`, `data`, `research`), statuses
(`active`, `research`, `archived`) and sort keys (`recent`, `name`, `reference`).

`shared/utils/catalogue.ts` owns `parseCatalogueDataset`. It validates the
document when the server process starts: required strings, kebab-case and
unique slugs, known facet values, integer years, non-empty descriptions,
facts and stack arrays, valid dates, and plate numbers in the range 1 to 12. A
malformed dataset throws at import time. The build and the first request fail
instead of serving an empty index.

`server/utils/dataset.ts` parses the JSON once and exposes it to the rest of the
server. `server/api/projects.get.ts` and `server/api/projects/[slug].get.ts` are
the only HTTP read paths. Both are consumed during SSR through
`useRequestFetch`, so the server render reads the dataset without a loopback
HTTP round trip.

Counts are derived at render time from the parsed entry list. The index hero,
the result heading and the empty state read `projects.length`; facet counts are
computed from the same entries after the active filters are applied. No prose or
metadata file repeats the total.

Editing the catalogue requires a rebuild. The JSON is bundled into the server
output.

## Visual system

The interface uses the Sifr v6 kit. `shared/design-tokens.css` maps the kit
palette to semantic tokens: void, surface, raised and line for dark surfaces,
pale and cloud for text, fog for muted text, mist for disabled states and
non-text boundaries, and eye `#f93a7a` as the only accent. Corners are square.

Tektur is the display face and Fira Code carries body, interface and code text.
Both are self-hosted from `public/fonts/` with no external fetch. The header
mark and the favicon set come from the kit. The only gradients are inside the
mark artwork for the rim and eye bloom; the select chevron is a vector, not a
gradient.

## Routing

| Route | Rendering | Purpose |
| --- | --- | --- |
| `/` | SSR | Index, search, facets and sort |
| `/projects/[slug]` | SSR | One catalogue entry, fact sheet, plate and pager |
| `/method` | SSR | Scope and measurement notes |
| `/api/projects` | Server handler | Full catalogue and default facet counts |
| `/api/projects/[slug]` | Server handler | One entry plus adjacent links |
| any other path | SSR | 404 error page inside the site layout |

The index calls `useAsyncData` with a stable key and the typed client in
`app/composables/useCatalogueApi.ts`. A missing or failed response throws a 500.
A detail response without a matching slug throws 404.

## URL state

The address bar is the source of truth for the index view. Four keys are
recognised:

| Key | Meaning | Canonical form |
| --- | --- | --- |
| `q` | Search text | Trimmed, control characters stripped, capped at 120 characters |
| `discipline` | Selected disciplines | Comma-separated values in declaration order |
| `status` | Selected statuses | Comma-separated values in declaration order |
| `sort` | Sort order | `recent`, `name` or `reference` |

`parseCatalogueQuery` turns raw route values into a bounded
`CatalogueQuery`. Unknown keys, unknown facet values and invalid sort keys are
discarded. Repeated and comma-separated facet values are accepted.

`buildCatalogueQuery` does the reverse and omits defaults. The unfiltered index
is `/`, not `/?q=&sort=recent`.

Typing replaces the current history entry after a 180 ms debounce, so a search
does not create one history entry per keystroke. A submitted search, a facet
change and a sort change push a new history entry. Back and forward therefore
restore meaningful states, while a reload reconstructs the current view from
the URL alone.

Facet counts are contextual. A group is counted with the other group and the
search text applied, so a count states how many entries a choice would keep or
add.

The detail route accepts a `from` parameter. The index builds it from the
canonical query string, and the back link parses it again, so returning from an
entry restores the filter set that opened it.

## Render path

1. The request arrives at the Nitro server.
2. Nuxt resolves the page component and runs its `setup`.
3. `useAsyncData` fetches `/api/projects` through the local handler.
4. The page filters and sorts the returned entries on the server.
5. Vue serialises the page, including the result list, into the HTML response.
6. The client bundle hydrates the same markup. Search and filter changes then
   update the route, and Nuxt re-renders the page from the URL.

The client does not fetch the catalogue again on first load. There is no
client-side data waterfall before the list appears.

`app/plugins/focus.client.ts` marks the document as hydrated and manages focus
after client-side route changes. Query-only changes leave focus where it is.

## Accessibility

- The layout exposes a skip link, a banner, a `main` landmark with
  `tabindex="-1"`, a contentinfo footer and a labelled primary navigation.
- Each page has one `h1`.
- Search, facet groups and sort have visible labels. The search field is a
  `search` input inside a `role="search"` form.
- The result count is repeated in a polite, atomic live region.
- Focus moves to the new `h1` after a client-side route change, and a second
  live region announces the page title.
- Pressing `/` focuses the search field. The skip link is the first tab stop on
  a fresh document.
- Focus rings use a two-pixel outline with an offset.
- `prefers-reduced-motion` collapses the transition tokens to 0.01 ms and the
  tests assert computed durations at or below 0.001 s.
- The layout avoids horizontal scrolling at phone widths and at a 640 px
  viewport, and interactive targets are at least 24 by 24 CSS pixels at 390 px.

The Playwright suite checks these properties rather than relying on the
implementation notes. Axe runs with the WCAG 2.0 and 2.1 A and AA rule sets
against the index, method, detail and 404 pages.

## Tests and scripts

- `tests/unit/catalogue.spec.ts` covers parsing, canonicalisation, filtering,
  sorting, facet counts and dataset rejection cases.
- `tests/unit/contrast.spec.ts` computes WCAG contrast from the colour tokens.
- `tests/e2e/` covers the index, detail route, 404 route, keyboard flow, axe,
  reduced motion and phone layout.
- `scripts/perf-budget.mjs` serves the production build, samples LCP and CLS in
  headless Chromium and fails above 2500 ms or 0.1.
- `scripts/ensure-build.mjs` builds before Playwright when the output is
  missing or older than the source.
