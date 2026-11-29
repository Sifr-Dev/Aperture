import {
  DEFAULT_QUERY,
  type CatalogueQuery,
  type Discipline,
  type ProjectStatus,
  type SortKey
} from '#shared/types/project'
import { buildCatalogueQuery, hasActiveQuery, parseCatalogueQuery } from '#shared/utils/catalogue'

/**
 * Two-way binding between the address bar and the filter UI.
 *
 * - The URL is the source of truth, so a deep link renders the same result on
 *   the server and after hydration.
 * - Typing uses `replace` (no history entry per keystroke); explicit facet
 *   changes and sorting use `push` so browser back/forward is meaningful.
 */
export function useCatalogueQueryState() {
  const route = useRoute()
  const router = useRouter()

  const query = computed<CatalogueQuery>(() => parseCatalogueQuery(route.query))
  const searchInput = ref(query.value.q)
  let debounce: ReturnType<typeof setTimeout> | undefined

  watch(
    () => route.query.q,
    () => {
      const fromUrl = query.value.q
      if (fromUrl !== searchInput.value) searchInput.value = fromUrl
    }
  )

  function cancelPending() {
    if (debounce !== undefined) {
      clearTimeout(debounce)
      debounce = undefined
    }
  }

  function commit(patch: Partial<CatalogueQuery>, history: 'push' | 'replace' = 'push') {
    cancelPending()
    // The URL lags the input by the debounce window. A facet or sort change
    // must not discard how much the user has already typed.
    const next: CatalogueQuery = { ...query.value, q: searchInput.value, ...patch }
    const target = buildCatalogueQuery(next)
    const current = buildCatalogueQuery(query.value)

    if (canonical(target) === canonical(current)) return

    void router[history]({ path: route.path, query: target })
  }

  function setSearch(value: string) {
    searchInput.value = value
    cancelPending()
    debounce = setTimeout(() => {
      debounce = undefined
      commit({ q: searchInput.value }, 'replace')
    }, 180)
  }

  function submitSearch() {
    commit({ q: searchInput.value }, 'push')
  }

  function toggleDiscipline(value: Discipline) {
    const selected = query.value.disciplines
    commit({
      disciplines: selected.includes(value)
        ? selected.filter((item) => item !== value)
        : [...selected, value]
    })
  }

  function toggleStatus(value: ProjectStatus) {
    const selected = query.value.statuses
    commit({
      statuses: selected.includes(value)
        ? selected.filter((item) => item !== value)
        : [...selected, value]
    })
  }

  function setSort(value: SortKey) {
    commit({ sort: value })
  }

  function reset() {
    searchInput.value = ''
    commit(DEFAULT_QUERY)
  }

  const filtersActive = computed(() => hasActiveQuery(query.value))

  onScopeDispose(cancelPending)

  return {
    route,
    query,
    searchInput,
    filtersActive,
    setSearch,
    submitSearch,
    toggleDiscipline,
    toggleStatus,
    setSort,
    reset
  }
}

function canonical(query: Record<string, string>): string {
  return Object.keys(query)
    .sort()
    .map((key) => `${key}=${query[key]}`)
    .join('&')
}
