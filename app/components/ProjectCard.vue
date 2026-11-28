<script setup lang="ts">
import type { CatalogueEntry } from '#shared/types/project'
import { statusLabel } from '#shared/utils/catalogue'

const props = defineProps<{
  entry: CatalogueEntry
  fromQuery?: string
}>()

const to = computed(() => ({
  path: `/projects/${props.entry.slug}`,
  query: props.fromQuery ? { from: props.fromQuery } : {}
}))

const nameId = computed(() => `entry-name-${props.entry.slug}`)
</script>

<template>
  <li class="entry">
    <span class="entry__ref" aria-hidden="true">{{ entry.reference }}</span>

    <div class="entry__body">
      <h2 :id="nameId" class="entry__name">{{ entry.name }}</h2>
      <p class="entry__role">{{ entry.role }}</p>
      <p class="entry__summary">{{ entry.summary }}</p>
    </div>

    <div class="entry__side">
      <span class="status" :data-status="entry.status">{{ statusLabel(entry.status) }}</span>
      <div class="tags" aria-hidden="true">
        <span v-for="tech in entry.stack.slice(0, 3)" :key="tech" class="tag">{{ tech }}</span>
      </div>
      <span class="entry__year">{{ entry.year }}</span>
    </div>

    <!--
      One stretched link per row. The link itself carries a short label so the
      link list stays readable; the visible heading and summary stay outside it
      so their text never conflicts with the accessible name.
    -->
    <NuxtLink
      class="entry__link"
      :to="to"
      :data-entry="entry.slug"
      :aria-label="`${entry.name} — ${entry.role}`"
    >
      <span class="sr-only">Open the {{ entry.name }} catalogue entry</span>
    </NuxtLink>
  </li>
</template>
