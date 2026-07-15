<script setup lang="ts">
import { buildCatalogueQuery, computeFacets, filterCatalogue } from '#shared/utils/catalogue'

const api = useCatalogueApi()
const { data, error } = await useAsyncData('catalogue', () => api.list())

if (error.value || !data.value) {
  throw createError({
    statusCode: 500,
    statusMessage: 'Catalogue unavailable'
  })
}

const catalogue = computed(() => data.value!)

const {
  query,
  searchInput,
  filtersActive,
  setSearch,
  submitSearch,
  toggleDiscipline,
  toggleStatus,
  setSort,
  reset
} = useCatalogueQueryState()

const results = computed(() => filterCatalogue(catalogue.value.projects, query.value))
const facets = computed(() => computeFacets(catalogue.value.projects, query.value))
const fromQuery = computed(() => new URLSearchParams(buildCatalogueQuery(query.value)).toString())

const countLabel = computed(() => {
  const shown = results.value.length
  const total = catalogue.value.total
  if (!filtersActive.value) return `${total} entries`
  return `${shown} of ${total} entries`
})

const updatedLabel = computed(() =>
  new Date(`${catalogue.value.updated}T00:00:00Z`).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC'
  })
)

useSeoMeta({
  title: 'Aperture · Sifr engineering catalogue',
  description: `A server-rendered index of ${catalogue.value.total} engineering projects from the Sifr workshop, searchable and filterable by URL.`,
  ogTitle: 'Aperture · Sifr engineering catalogue',
  ogDescription:
    'Systems, interfaces, infrastructure and research. Server-rendered, keyboard-first, URL-addressable.',
  ogType: 'website'
})
</script>

<template>
  <div class="page-shell">
    <section class="hero" aria-labelledby="catalogue-title">
      <div>
        <p class="eyebrow eyebrow--accent">Sifr workshop · engineering catalogue</p>
        <h1 id="catalogue-title" class="hero__display">Aperture</h1>
      </div>

      <div class="hero__aside">
        <p class="hero__lede">
          A working index of {{ catalogue.total }} projects: native systems, interfaces,
          infrastructure and research. Read the entry, then verify it at the source.
        </p>
        <dl class="hero__meta">
          <div>
            <dt>Entries</dt>
            <dd>{{ catalogue.total }}</dd>
          </div>
          <div>
            <dt>Updated</dt>
            <dd>{{ updatedLabel }}</dd>
          </div>
          <div>
            <dt>Rendering</dt>
            <dd>Server-side</dd>
          </div>
          <div>
            <dt>State</dt>
            <dd>In the URL</dd>
          </div>
        </dl>
      </div>
    </section>

    <CatalogueControls
      :search="searchInput"
      :query="query"
      :facets="facets"
      @update:search="setSearch"
      @submit="submitSearch"
      @reset="reset"
      @toggle-discipline="toggleDiscipline"
      @toggle-status="toggleStatus"
      @update:sort="setSort"
    />

    <section class="results" aria-labelledby="results-heading">
      <div class="results__head">
        <h2 id="results-heading" class="results__count">
          <strong>{{ countLabel }}</strong>
          <span v-if="query.q" class="sr-only"> matching “{{ query.q }}”</span>
        </h2>
        <p
          id="results-live"
          class="sr-only"
          role="status"
          aria-live="polite"
          aria-atomic="true"
        >
          {{ countLabel }}<template v-if="query.q"> matching “{{ query.q }}”</template>
        </p>
        <p class="results__hint" aria-hidden="true">
          {{ filtersActive ? 'Deep-linkable filter state' : 'Ordered by recent cycle' }}
        </p>
      </div>

      <ol v-if="results.length" class="entry-list" aria-label="Catalogue entries">
        <ProjectCard
          v-for="entry in results"
          :key="entry.slug"
          :entry="entry"
          :from-query="fromQuery"
        />
      </ol>

      <div v-else class="empty">
        <p class="eyebrow eyebrow--accent">No matches</p>
        <h2>Nothing in the aperture.</h2>
        <p>
          No entry matches the current search and filters. Clear the query or widen the
          disciplines. The index only holds {{ catalogue.total }} projects.
        </p>
        <button type="button" class="button" @click="reset">Clear search and filters</button>
      </div>
    </section>
  </div>
</template>
