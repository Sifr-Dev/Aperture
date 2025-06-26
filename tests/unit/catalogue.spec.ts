import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import type { CatalogueEntry, CatalogueQuery } from '#shared/types/project'
import {
  buildCatalogueQuery,
  computeFacets,
  filterCatalogue,
  hasActiveQuery,
  matchesSearch,
  parseCatalogueDataset,
  parseCatalogueQuery,
  sortCatalogue
} from '#shared/utils/catalogue'

const raw = JSON.parse(
  readFileSync(new URL('../../server/data/projects.json', import.meta.url), 'utf8')
) as unknown

const dataset = parseCatalogueDataset(raw)
const entries = dataset.projects

const emptyQuery: CatalogueQuery = {
  q: '',
  disciplines: [],
  statuses: [],
  sort: 'recent'
}

describe('dataset', () => {
  it('parses the committed JSON dataset with unique slugs and references', () => {
    expect(entries.length).toBeGreaterThanOrEqual(20)
    expect(new Set(entries.map((entry) => entry.slug)).size).toBe(entries.length)
    expect(new Set(entries.map((entry) => entry.reference)).size).toBe(entries.length)
  })

  it('keeps every entry within the plate and description contract', () => {
    for (const entry of entries) {
      expect(entry.plate).toBeGreaterThanOrEqual(1)
      expect(entry.plate).toBeLessThanOrEqual(12)
      expect(entry.description.length).toBeGreaterThan(0)
      expect(entry.facts.length).toBeGreaterThan(0)
      expect(entry.reference).toMatch(/^NEG-\d{3}$/)
    }
  })

  it('rejects a duplicate slug instead of silently overriding an entry', () => {
    const copy = structuredClone(raw) as { projects: CatalogueEntry[] }
    copy.projects.push({ ...copy.projects[0]! })
    expect(() => parseCatalogueDataset(copy)).toThrow(/duplicate slug/)
  })

  it('rejects an unknown discipline and an out-of-range plate', () => {
    const badDiscipline = structuredClone(raw) as {
      projects: Array<Record<string, unknown>>
    }
    badDiscipline.projects[0]!.disciplines = ['astrology']
    expect(() => parseCatalogueDataset(badDiscipline)).toThrow(/unknown discipline/)

    const badPlate = structuredClone(raw) as {
      projects: Array<Record<string, unknown>>
    }
    badPlate.projects[0]!.plate = 99
    expect(() => parseCatalogueDataset(badPlate)).toThrow(/plate/)
  })

  it('rejects a dataset without a valid date', () => {
    expect(() => parseCatalogueDataset({ updated: 'yesterday', projects: [] })).toThrow(
      /expected YYYY-MM-DD/
    )
  })
})

describe('parseCatalogueQuery', () => {
  it('returns defaults for an empty route query', () => {
    expect(parseCatalogueQuery({})).toEqual(emptyQuery)
  })

  it('trims search, strips control characters and caps length', () => {
    const parsed = parseCatalogueQuery({ q: '  rust\u0000\u0007  ' + 'x'.repeat(200) })
    expect(parsed.q.startsWith('rust')).toBe(true)
    expect(parsed.q.length).toBe(120)
    expect(parsed.q).not.toContain('\u0000')
  })

  it('accepts comma separated and repeated facet values in canonical order', () => {
    const parsed = parseCatalogueQuery({
      discipline: ['data', 'systems'],
      status: 'active,research'
    })
    expect(parsed.disciplines).toEqual(['systems', 'data'])
    expect(parsed.statuses).toEqual(['active', 'research'])
  })

  it('drops unknown values and invalid sort keys', () => {
    const parsed = parseCatalogueQuery({
      discipline: 'systems,astrology',
      status: 'retired',
      sort: 'price'
    })
    expect(parsed.disciplines).toEqual(['systems'])
    expect(parsed.statuses).toEqual([])
    expect(parsed.sort).toBe('recent')
  })
})

describe('buildCatalogueQuery', () => {
  it('omits defaults so the unfiltered index has a clean URL', () => {
    expect(buildCatalogueQuery(emptyQuery)).toEqual({})
  })

  it('round-trips a non-default query', () => {
    const query: CatalogueQuery = {
      q: 'kernel',
      disciplines: ['data', 'research'],
      statuses: ['research'],
      sort: 'name'
    }
    const built = buildCatalogueQuery(query)
    expect(built).toEqual({
      q: 'kernel',
      discipline: 'data,research',
      status: 'research',
      sort: 'name'
    })
    expect(parseCatalogueQuery(built)).toEqual({
      ...query,
      disciplines: ['data', 'research']
    })
  })

  it('marks a query as active only when it filters something', () => {
    expect(hasActiveQuery(emptyQuery)).toBe(false)
    expect(hasActiveQuery({ ...emptyQuery, sort: 'name' })).toBe(false)
    expect(hasActiveQuery({ ...emptyQuery, q: 'rust' })).toBe(true)
  })
})

describe('filterCatalogue', () => {
  it('finds entries by stack token', () => {
    const results = filterCatalogue(entries, { ...emptyQuery, q: 'flac' })
    expect(results.map((entry) => entry.slug)).toEqual(['nocturne'])
  })

  it('requires every search token to match', () => {
    const both = filterCatalogue(entries, { ...emptyQuery, q: 'rust http' })
    expect(both.length).toBeGreaterThan(0)
    for (const entry of both) {
      expect(matchesSearch(entry, 'rust http')).toBe(true)
    }
    expect(both.map((entry) => entry.slug)).toContain('quasar')
  })

  it('ORs values inside a facet group and ANDs across groups', () => {
    const query: CatalogueQuery = {
      ...emptyQuery,
      disciplines: ['data', 'systems'],
      statuses: ['active']
    }
    const results = filterCatalogue(entries, query)
    expect(results.length).toBeGreaterThan(0)
    for (const entry of results) {
      expect(entry.status).toBe('active')
      expect(
        entry.disciplines.some((discipline) => ['data', 'systems'].includes(discipline))
      ).toBe(true)
    }
  })

  it('returns an empty list for a search with no possible match', () => {
    expect(filterCatalogue(entries, { ...emptyQuery, q: 'zzzz-no-such-project' })).toEqual([])
  })

  it('sorts recent entries by descending cycle, then name', () => {
    const sorted = sortCatalogue(entries, 'recent')
    for (let index = 1; index < sorted.length; index += 1) {
      const previous = sorted[index - 1]!
      const current = sorted[index]!
      expect(previous.year).toBeGreaterThanOrEqual(current.year)
      if (previous.year === current.year) {
        expect(previous.name.localeCompare(current.name)).toBeLessThanOrEqual(0)
      }
    }
  })

  it('sorts by name and by reference', () => {
    const byName = sortCatalogue(entries, 'name')
    expect(byName[0]!.name.localeCompare(byName.at(-1)!.name)).toBeLessThanOrEqual(0)

    const byReference = sortCatalogue(entries, 'reference')
    expect(byReference[0]!.reference).toBe('NEG-001')
  })
})

describe('computeFacets', () => {
  it('counts status facets against the active discipline filter', () => {
    const query: CatalogueQuery = { ...emptyQuery, disciplines: ['data'] }
    const facets = computeFacets(entries, query)
    const total = facets.statuses.reduce((sum, facet) => sum + facet.count, 0)
    const dataEntries = entries.filter((entry) => entry.disciplines.includes('data'))
    expect(total).toBe(dataEntries.length)
    expect(facets.disciplines.find((facet) => facet.value === 'data')!.count).toBe(dataEntries.length)
  })

  it('applies search text before counting both facet groups', () => {
    const query: CatalogueQuery = { ...emptyQuery, q: 'rust' }
    const facets = computeFacets(entries, query)
    const matching = entries.filter((entry) => matchesSearch(entry, 'rust'))
    const statusTotal = facets.statuses.reduce((sum, facet) => sum + facet.count, 0)
    expect(statusTotal).toBe(matching.length)
  })

  it('exposes every discipline and status, including zero counts', () => {
    const facets = computeFacets(entries, { ...emptyQuery, q: 'no-such-thing' })
    expect(facets.disciplines.map((facet) => facet.value)).toEqual([
      'systems',
      'interface',
      'infrastructure',
      'data',
      'research'
    ])
    expect(facets.statuses.map((facet) => facet.value)).toEqual([
      'active',
      'research',
      'archived'
    ])
    expect(facets.disciplines.every((facet) => facet.count === 0)).toBe(true)
  })
})
