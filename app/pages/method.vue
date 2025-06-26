<script setup lang="ts">
useSeoMeta({
  title: 'Method — Aperture',
  description:
    'How Aperture is built and verified: SSR, URL-state search, accessibility checks and performance budgets.',
  ogTitle: 'Method — Aperture',
  ogDescription: 'What is measured, what is claimed and what is deliberately out of scope.'
})
</script>

<template>
  <div class="page-shell page">
    <div>
      <p class="eyebrow eyebrow--accent">Method</p>
      <h1 class="page__title">What this index is, and what it is not.</h1>
    </div>

    <p class="page__lede">
      Aperture is a production-shaped frontend for a local catalogue. It exists to demonstrate
      server rendering, URL-addressable search, keyboard-first accessibility and enforced
      performance budgets — with commands that fail when those properties regress.
    </p>

    <div class="method">
      <section>
        <h2>One local dataset</h2>
        <p>
          Entries live in <code>server/data/projects.json</code> and are validated against a
          schema at import time. A malformed or duplicate entry fails the process rather than
          shipping an empty index. There is no external API and no database.
        </p>
      </section>

      <section>
        <h2>Server rendering</h2>
        <p>
          The index and detail routes are rendered by Nuxt on the server. Search and filter state
          is read from the URL during SSR, so a deep link returns the filtered result in the first
          HTML response. The same URL remains correct after hydration and on browser
          back/forward.
        </p>
      </section>

      <section>
        <h2>Accessibility</h2>
        <p>
          Landmarks, a skip link, visible focus, labelled controls, live result counts and
          reduced-motion support are part of the implementation. Playwright audits the home,
          detail, method and 404 pages with axe, and a keyboard-only test drives the whole flow.
        </p>
      </section>

      <section>
        <h2>Performance</h2>
        <p>
          Fonts are self-hosted and subset; there is no raster hero image and no client-side data
          waterfall. A Playwright script loads the production build in headless Chromium, records
          LCP and CLS over five samples and fails above the documented thresholds. The README
          records the observed numbers and the exact methodology.
        </p>
      </section>

      <section>
        <h2>Scope</h2>
        <p>
          This repository implements one application in Nuxt 4. There is no Angular or other
          second-framework build here: shipping one without its own tests would be a claim without
          evidence, so it is left out and stated as such in the README.
        </p>
      </section>

      <section>
        <h2>Honest limits</h2>
        <p>
          Catalogue entries are curated metadata, not live project telemetry. No benchmark figures
          from sibling projects are repeated here. LCP and CLS are lab measurements from one
          machine and are not field data. The dataset is read-only and has no authoring interface.
        </p>
      </section>
    </div>
  </div>
</template>
