# Limits

**English** | [العربية](ar/limits.md)

Aperture is a standalone demonstration of a server-rendered, URL-addressable
index. It is not the Sifr portfolio and it is not published as a package or a
site.

## Data and authoring

- The catalogue is a hand-curated JSON file. There is no CMS, database,
  upstream API or authoring interface.
- The dataset is compiled into the server bundle. A content change requires a
  rebuild and a redeploy.
- The schema validation rejects structural mistakes. It does not judge whether
  an entry is accurate, current or well written.
- Search is a case-insensitive literal token match over the entry text. It has
  no stemming, fuzzy matching, ranking, typo tolerance or semantic search.
- Facets combine with OR inside a group and AND across groups. There is no
  negation, range filter or saved-search feature.
- Counts describe the local dataset. They are not telemetry from the projects
  listed.

## Rendering and runtime

- The application is a single Nuxt 4 build with one test suite.
- The runtime is Node 22 or newer with Bun 1.4 for the documented commands.
- There is no authentication, write path, rate limiting or multi-tenant
  behaviour. The API is read-only.
- The `/api` responses carry a short public cache header. There is no CDN,
  edge cache or cache invalidation flow in the repository.
- Nothing is deployed. No public host, domain or release pipeline is
  configured.

## Verification

- End-to-end tests run Chromium only, at desktop 1280 by 900 and with the
  Playwright Pixel 7 profile. The phone layout spec pins 390 by 844 and also
  checks 844 by 390. Emulation is not a physical device, iOS Safari or Android
  Chrome on real hardware.
- Axe catches automated WCAG failures only. No manual screen-reader pass was
  performed, and no assistive technology matrix is claimed.
- Target size is asserted from computed geometry at 390 px. It is not audited
  by axe.
- The 200 percent zoom check uses a 640 px viewport. It is not a browser zoom
  automation.
- The performance script reports lab LCP, CLS, FCP and TTFB from one machine.
  There is no field RUM, CrUX comparison, Lighthouse score, INP or throttled
  network profile. CPU throttling is a Chrome DevTools setting, not a device
  profile.
- The generated plates are deterministic SVG studies. They are not depictions
  of the projects they sit beside.

## Scope

- The interface has no light theme. It uses the kit's dark surfaces.
- No RSS or Atom feed, per-discipline landing pages, comparison view or export.
- No web-vitals beacon, analytics or error reporting.
- No Firefox or WebKit Playwright projects.
- No service worker or offline mode.
- The copy is English in the interface. The README is English and Arabic. The
  catalogue itself has no localisation layer.
