<script setup lang="ts">
import type {
  CatalogueFacets,
  CatalogueQuery,
  Discipline,
  ProjectStatus,
  SortKey
} from '#shared/types/project'

defineProps<{
  search: string
  query: CatalogueQuery
  facets: CatalogueFacets
}>()

const emit = defineEmits<{
  'update:search': [value: string]
  submit: []
  reset: []
  'toggle-discipline': [value: Discipline]
  'toggle-status': [value: ProjectStatus]
  'update:sort': [value: SortKey]
}>()

const searchInput = ref<HTMLInputElement | null>(null)

function onInput(event: Event) {
  emit('update:search', (event.target as HTMLInputElement).value)
}

function onSort(event: Event) {
  emit('update:sort', (event.target as HTMLSelectElement).value as SortKey)
}

function focusSearch(event: KeyboardEvent) {
  if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey) return
  const target = event.target as HTMLElement | null
  const tag = target?.tagName.toLowerCase()
  if (tag === 'input' || tag === 'textarea' || tag === 'select' || target?.isContentEditable) return
  event.preventDefault()
  searchInput.value?.focus()
}

onMounted(() => window.addEventListener('keydown', focusSearch))
onBeforeUnmount(() => window.removeEventListener('keydown', focusSearch))
</script>

<template>
  <form
    class="controls"
    role="search"
    aria-labelledby="controls-heading"
    method="get"
    action="/"
    @submit.prevent="emit('submit')"
  >
    <h2 id="controls-heading" class="sr-only">Search and filter the catalogue</h2>

    <div class="search-row">
      <div class="search-field">
        <label class="search-field__label" for="catalogue-search">
          <span>Search entries</span>
          <span class="search-field__hint" aria-hidden="true">press / to focus</span>
        </label>
        <input
          id="catalogue-search"
          ref="searchInput"
          class="search-field__input"
          type="search"
          name="q"
          :value="search"
          placeholder="Try “terminal”, “Rust”, “storage”…"
          autocomplete="off"
          spellcheck="false"
          aria-describedby="search-note"
          @input="onInput"
        />
        <p id="search-note" class="sr-only">
          Results update as you type and are stored in the address bar. Press Enter to commit the
          search immediately.
        </p>
      </div>

      <div class="search-actions">
        <button type="submit" class="button button--primary">Search</button>
        <a v-if="query.q || query.disciplines.length || query.statuses.length" href="/" class="button button--ghost" @click.prevent="emit('reset')">
          Clear all
        </a>
      </div>
    </div>

    <div class="filter-row">
      <fieldset class="filter-group">
        <legend>Discipline</legend>
        <div class="chips">
          <label
            v-for="facet in facets.disciplines"
            :key="facet.value"
            class="chip"
          >
            <input
              type="checkbox"
              name="discipline"
              :value="facet.value"
              :checked="query.disciplines.includes(facet.value)"
              :disabled="facet.count === 0 && !query.disciplines.includes(facet.value)"
              @change="emit('toggle-discipline', facet.value)"
            />
            <span>{{ facet.label }}</span>
            <span class="chip__count" aria-hidden="true">{{ facet.count }}</span>
            <span class="sr-only">{{ facet.count }} entries</span>
          </label>
        </div>
      </fieldset>

      <fieldset class="filter-group">
        <legend>Status</legend>
        <div class="chips">
          <label v-for="facet in facets.statuses" :key="facet.value" class="chip">
            <input
              type="checkbox"
              name="status"
              :value="facet.value"
              :checked="query.statuses.includes(facet.value)"
              :disabled="facet.count === 0 && !query.statuses.includes(facet.value)"
              @change="emit('toggle-status', facet.value)"
            />
            <span>{{ facet.label }}</span>
            <span class="chip__count" aria-hidden="true">{{ facet.count }}</span>
            <span class="sr-only">{{ facet.count }} entries</span>
          </label>
        </div>
      </fieldset>

      <div class="sort-field">
        <label for="catalogue-sort">Sort</label>
        <select id="catalogue-sort" name="sort" :value="query.sort" @change="onSort">
          <option value="recent" :selected="query.sort === 'recent'">Recent cycle</option>
          <option value="name" :selected="query.sort === 'name'">Name</option>
          <option value="reference" :selected="query.sort === 'reference'">Reference</option>
        </select>
      </div>
    </div>
  </form>
</template>
