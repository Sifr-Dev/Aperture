import {
  DEFAULT_QUERY,
  DISCIPLINES,
  SORTS,
  STATUSES,
  type CatalogueDataset,
  type CatalogueEntry,
  type CatalogueFacets,
  type CatalogueQuery,
  type Discipline,
  type ProjectStatus,
  type SortKey
} from '#shared/types/project'

export const QUERY_KEYS = {
  search: 'q',
  disciplines: 'discipline',
  statuses: 'status',
  sort: 'sort'
} as const

const DISCIPLINE_LABELS: Record<Discipline, string> = {
  systems: 'Systems',
  interface: 'Interface',
  infrastructure: 'Infrastructure',
  data: 'Data',
  research: 'Research'
}

const STATUS_LABELS: Record<ProjectStatus, string> = {
  active: 'Active',
  research: 'Research',
  archived: 'Archived'
}

const SORT_VALUES = new Set<string>(SORTS)

export function isDiscipline(value: string): value is Discipline {
  return (DISCIPLINES as readonly string[]).includes(value)
}

export function isStatus(value: string): value is ProjectStatus {
  return (STATUSES as readonly string[]).includes(value)
}

export function isSortKey(value: string): value is SortKey {
  return SORT_VALUES.has(value)
}

export function disciplineLabel(value: Discipline): string {
  return DISCIPLINE_LABELS[value]
}

export function statusLabel(value: ProjectStatus): string {
  return STATUS_LABELS[value]
}

function untypedList(value: unknown): string[] {
  if (typeof value === 'string') {
    return value
      .split(',')
      .map((part) => part.trim().toLowerCase())
      .filter(Boolean)
  }
  if (Array.isArray(value)) {
    return value.flatMap((part) => untypedList(part))
  }
  return []
}

function canonicalSelection<T extends string>(
  selected: string[],
  allowed: readonly T[]
): T[] {
  const seen = new Set(selected)
  return allowed.filter((value) => seen.has(value))
}

/**
 * Parses raw route query values into a bounded, canonical query object.
 * Unknown keys, unknown facet values and unsafe input are discarded rather
 * than forwarded to the filter layer.
 */
export function parseCatalogueQuery(input: Record<string, unknown> = {}): CatalogueQuery {
  const rawSearch = input[QUERY_KEYS.search]
  const search = (typeof rawSearch === 'string' ? rawSearch : '')
    // Strip C0/C1 control characters from untrusted URL input.
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .trim()
    .slice(0, 120)

  const rawSort = input[QUERY_KEYS.sort]
  const sort = typeof rawSort === 'string' && isSortKey(rawSort) ? rawSort : DEFAULT_QUERY.sort

  return {
    q: search,
    disciplines: canonicalSelection(untypedList(input[QUERY_KEYS.disciplines]), DISCIPLINES),
    statuses: canonicalSelection(untypedList(input[QUERY_KEYS.statuses]), STATUSES),
    sort
  }
}

/**
 * Builds a canonical query object for the router. Defaults are omitted so the
 * bare `/` route and an unfiltered search share one URL.
 */
export function buildCatalogueQuery(query: CatalogueQuery): Record<string, string> {
  const params: Record<string, string> = {}
  const search = query.q.trim()
  if (search) params[QUERY_KEYS.search] = search
  if (query.disciplines.length) params[QUERY_KEYS.disciplines] = query.disciplines.join(',')
  if (query.statuses.length) params[QUERY_KEYS.statuses] = query.statuses.join(',')
  if (query.sort !== DEFAULT_QUERY.sort) params[QUERY_KEYS.sort] = query.sort
  return params
}

export function hasActiveQuery(query: CatalogueQuery): boolean {
  return Boolean(query.q) || query.disciplines.length > 0 || query.statuses.length > 0
}

function haystack(entry: CatalogueEntry): string {
  return [
    entry.name,
    entry.reference,
    entry.role,
    entry.summary,
    entry.description.join(' '),
    entry.stack.join(' '),
    entry.disciplines.join(' '),
    entry.status,
    String(entry.year)
  ]
    .join(' ')
    .toLowerCase()
}

export function matchesSearch(entry: CatalogueEntry, search: string): boolean {
  const tokens = search.toLowerCase().split(/\s+/).filter(Boolean)
  if (!tokens.length) return true
  const hay = haystack(entry)
  return tokens.every((token) => hay.includes(token))
}

export function matchesFacets(entry: CatalogueEntry, query: CatalogueQuery): boolean {
  const disciplineOk =
    query.disciplines.length === 0 ||
    entry.disciplines.some((discipline) => query.disciplines.includes(discipline))
  const statusOk = query.statuses.length === 0 || query.statuses.includes(entry.status)
  return disciplineOk && statusOk
}

export function sortCatalogue(entries: CatalogueEntry[], sort: SortKey): CatalogueEntry[] {
  const sorted = [...entries]
  sorted.sort((a, b) => {
    if (sort === 'name') return a.name.localeCompare(b.name)
    if (sort === 'reference') return a.reference.localeCompare(b.reference)
    if (a.year !== b.year) return b.year - a.year
    return a.name.localeCompare(b.name)
  })
  return sorted
}

export function filterCatalogue(entries: CatalogueEntry[], query: CatalogueQuery): CatalogueEntry[] {
  const filtered = entries.filter(
    (entry) => matchesSearch(entry, query.q) && matchesFacets(entry, query)
  )
  return sortCatalogue(filtered, query.sort)
}

/**
 * Facet counts are contextual: each group is counted with the *other* groups
 * applied, so a count answers "how many results would this add or keep?".
 */
export function computeFacets(entries: CatalogueEntry[], query: CatalogueQuery): CatalogueFacets {
  const textMatches = entries.filter((entry) => matchesSearch(entry, query.q))

  const forDisciplines = textMatches.filter((entry) => query.statuses.includes(entry.status) || !query.statuses.length)
  const forStatuses = textMatches.filter(
    (entry) =>
      !query.disciplines.length ||
      entry.disciplines.some((discipline) => query.disciplines.includes(discipline))
  )

  return {
    disciplines: DISCIPLINES.map((value) => ({
      value,
      label: DISCIPLINE_LABELS[value],
      count: forDisciplines.filter((entry) => entry.disciplines.includes(value)).length
    })),
    statuses: STATUSES.map((value) => ({
      value,
      label: STATUS_LABELS[value],
      count: forStatuses.filter((entry) => entry.status === value).length
    }))
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function fail(path: string, reason: string): never {
  throw new TypeError(`catalogue dataset invalid at ${path}: ${reason}`)
}

function requireString(value: unknown, path: string): string {
  if (typeof value !== 'string' || !value.trim()) fail(path, 'expected a non-empty string')
  return value
}

/**
 * Validates the local JSON document at import time. This is the only place raw
 * JSON becomes typed data; a malformed dataset fails the build instead of
 * shipping an empty index.
 */
export function parseCatalogueDataset(raw: unknown): CatalogueDataset {
  if (!isRecord(raw)) fail('root', 'expected an object')
  const updated = requireString(raw.updated, 'updated')
  if (!/^\d{4}-\d{2}-\d{2}$/.test(updated)) fail('updated', 'expected YYYY-MM-DD')

  if (!Array.isArray(raw.projects) || raw.projects.length === 0) {
    fail('projects', 'expected a non-empty array')
  }

  const slugs = new Set<string>()
  const projects = raw.projects.map((candidate, index) => {
    const path = `projects[${index}]`
    if (!isRecord(candidate)) fail(path, 'expected an object')
    const slug = requireString(candidate.slug, `${path}.slug`)
    if (!/^[a-z0-9-]+$/.test(slug)) fail(`${path}.slug`, 'expected kebab-case')
    if (slugs.has(slug)) fail(`${path}.slug`, `duplicate slug "${slug}"`)
    slugs.add(slug)

    const disciplines = candidate.disciplines
    if (!Array.isArray(disciplines) || disciplines.length === 0) {
      fail(`${path}.disciplines`, 'expected at least one discipline')
    }
    const parsedDisciplines = disciplines.map((value, i) => {
      const discipline = requireString(value, `${path}.disciplines[${i}]`).toLowerCase()
      if (!isDiscipline(discipline)) fail(`${path}.disciplines[${i}]`, 'unknown discipline')
      return discipline
    })

    const status = requireString(candidate.status, `${path}.status`).toLowerCase()
    if (!isStatus(status)) fail(`${path}.status`, 'unknown status')

    const year = candidate.year
    if (typeof year !== 'number' || !Number.isInteger(year) || year < 2000 || year > 2100) {
      fail(`${path}.year`, 'expected an integer year')
    }

    const stack = candidate.stack
    if (!Array.isArray(stack) || !stack.length) fail(`${path}.stack`, 'expected a non-empty array')
    const parsedStack = stack.map((value, i) => requireString(value, `${path}.stack[${i}]`))

    const description = candidate.description
    if (!Array.isArray(description) || !description.length) {
      fail(`${path}.description`, 'expected at least one paragraph')
    }
    const parsedDescription = description.map((value, i) =>
      requireString(value, `${path}.description[${i}]`)
    )

    const facts = candidate.facts
    if (!Array.isArray(facts) || !facts.length) fail(`${path}.facts`, 'expected at least one fact')
    const parsedFacts = facts.map((fact, i) => {
      if (!isRecord(fact)) fail(`${path}.facts[${i}]`, 'expected an object')
      return {
        label: requireString(fact.label, `${path}.facts[${i}].label`),
        value: requireString(fact.value, `${path}.facts[${i}].value`)
      }
    })

    const plate = candidate.plate
    if (typeof plate !== 'number' || !Number.isInteger(plate) || plate < 1 || plate > 12) {
      fail(`${path}.plate`, 'expected an integer between 1 and 12')
    }

    return {
      slug,
      name: requireString(candidate.name, `${path}.name`),
      reference: requireString(candidate.reference, `${path}.reference`),
      role: requireString(candidate.role, `${path}.role`),
      year,
      status,
      disciplines: parsedDisciplines,
      stack: parsedStack,
      summary: requireString(candidate.summary, `${path}.summary`),
      description: parsedDescription,
      facts: parsedFacts,
      note: requireString(candidate.note, `${path}.note`),
      plate
    } satisfies CatalogueEntry
  })

  return { updated, projects }
}
