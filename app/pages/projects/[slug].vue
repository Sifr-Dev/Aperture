<script setup lang="ts">
import {
  buildCatalogueQuery,
  disciplineLabel,
  parseCatalogueQuery,
  statusLabel
} from '#shared/utils/catalogue'

const route = useRoute()
const api = useCatalogueApi()
const slug = computed(() => {
  const params = route.params as { slug?: string }
  return (params.slug ?? '').toLowerCase()
})

const { data, error } = await useAsyncData(`project:${slug.value}`, () => api.detail(slug.value))

if (error.value || !data.value) {
  const candidate = error.value as { statusCode?: number } | null
  const statusCode = candidate && candidate.statusCode === 500 ? 500 : 404
  throw createError({
    statusCode,
    statusMessage: statusCode === 404 ? 'Catalogue entry not found' : 'Catalogue unavailable'
  })
}

const detail = computed(() => data.value!)

const backTo = computed(() => {
  const raw = route.query.from
  if (typeof raw !== 'string' || !raw) return { path: '/' }
  const parsed = parseCatalogueQuery(Object.fromEntries(new URLSearchParams(raw)))
  return { path: '/', query: buildCatalogueQuery(parsed) }
})

const backLabel = computed(() => {
  const query = backTo.value.query
  return query && Object.keys(query).length ? 'Back to filtered index' : 'Back to the index'
})

useSeoMeta({
  title: `${detail.value.project.name} — Aperture`,
  description: detail.value.project.summary,
  ogTitle: `${detail.value.project.name} — Aperture`,
  ogDescription: detail.value.project.summary,
  ogType: 'article'
})

useHead(() => ({
  script: [
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'CreativeWork',
        name: detail.value.project.name,
        description: detail.value.project.summary,
        genre: detail.value.project.role,
        dateCreated: String(detail.value.project.year),
        keywords: detail.value.project.stack.join(', ')
      }).replace(/</g, '\\u003c')
    }
  ]
}))
</script>

<template>
  <article class="page-shell detail">
    <NuxtLink class="back-link" :to="backTo">
      <span aria-hidden="true">←</span>
      {{ backLabel }}
    </NuxtLink>

    <header class="detail__head">
      <div class="detail__meta">
        <span>{{ detail.project.reference }}</span>
        <span>{{ detail.project.year }}</span>
        <span class="status" :data-status="detail.project.status">
          {{ statusLabel(detail.project.status) }}
        </span>
        <span>{{ detail.project.disciplines.map(disciplineLabel).join(' · ') }}</span>
      </div>

      <h1 class="detail__title">{{ detail.project.name }}</h1>
      <p class="detail__role">{{ detail.project.role }}</p>
      <p class="detail__summary">{{ detail.project.summary }}</p>
    </header>

    <div class="detail__body">
      <section aria-labelledby="description-heading">
        <h2 id="description-heading" class="sr-only">Description</h2>
        <div class="prose">
          <p v-for="paragraph in detail.project.description" :key="paragraph.slice(0, 40)">
            {{ paragraph }}
          </p>
        </div>
      </section>

      <aside class="aside" aria-labelledby="facts-heading">
        <h2 id="facts-heading" class="sr-only">Fact sheet</h2>

        <figure class="plate">
          <ProjectPlate
            :plate="detail.project.plate"
            :name="detail.project.name"
            :reference="detail.project.reference"
          />
        </figure>

        <dl class="facts">
          <div v-for="fact in detail.project.facts" :key="fact.label" class="facts__row">
            <dt>{{ fact.label }}</dt>
            <dd>{{ fact.value }}</dd>
          </div>
          <div class="facts__row">
            <dt>Stack</dt>
            <dd>
              <span class="tags">
                <span v-for="tech in detail.project.stack" :key="tech" class="tag">{{ tech }}</span>
              </span>
            </dd>
          </div>
        </dl>

        <p class="detail__note">
          <strong>Catalogue note</strong>
          {{ detail.project.note }}
        </p>
      </aside>
    </div>

    <nav class="pager" aria-label="Adjacent catalogue entries">
      <NuxtLink
        v-if="detail.previous"
        class="pager__link"
        :to="`/projects/${detail.previous.slug}`"
        rel="prev"
      >
        <span class="pager__label">Previous</span>
        <span class="pager__name">{{ detail.previous.name }}</span>
      </NuxtLink>
      <span v-else class="pager__blank" />

      <NuxtLink
        v-if="detail.next"
        class="pager__link"
        :to="`/projects/${detail.next.slug}`"
        rel="next"
      >
        <span class="pager__label">Next</span>
        <span class="pager__name">{{ detail.next.name }}</span>
      </NuxtLink>
      <span v-else class="pager__blank" />
    </nav>
  </article>
</template>
