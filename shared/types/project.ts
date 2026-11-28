/**
 * Domain model for the Aperture catalogue.
 *
 * The dataset is hand-curated workshop metadata. It deliberately contains no
 * benchmark numbers: anything measurable belongs in the project it describes.
 */

export const DISCIPLINES = ['systems', 'interface', 'infrastructure', 'data', 'research'] as const
export type Discipline = (typeof DISCIPLINES)[number]

export const STATUSES = ['active', 'research', 'archived'] as const
export type ProjectStatus = (typeof STATUSES)[number]

export const SORTS = ['recent', 'name', 'reference'] as const
export type SortKey = (typeof SORTS)[number]

export interface CatalogueFact {
  label: string
  value: string
}

export interface CatalogueEntry {
  slug: string
  name: string
  reference: string
  role: string
  year: number
  status: ProjectStatus
  disciplines: Discipline[]
  stack: string[]
  summary: string
  description: string[]
  facts: CatalogueFact[]
  note: string
  /** Deterministic seed for the generated plate on the detail page. */
  plate: number
}

export interface CatalogueDataset {
  updated: string
  projects: CatalogueEntry[]
}

export interface Facet<T extends string = string> {
  value: T
  label: string
  count: number
}

export interface CatalogueFacets {
  disciplines: Facet<Discipline>[]
  statuses: Facet<ProjectStatus>[]
}

export interface CatalogueResponse {
  updated: string
  total: number
  projects: CatalogueEntry[]
  facets: CatalogueFacets
}

export interface NeighbourLink {
  slug: string
  name: string
  reference: string
}

export interface ProjectDetailResponse {
  project: CatalogueEntry
  previous: NeighbourLink | null
  next: NeighbourLink | null
}

export interface CatalogueQuery {
  q: string
  disciplines: Discipline[]
  statuses: ProjectStatus[]
  sort: SortKey
}

export const DEFAULT_QUERY: CatalogueQuery = {
  q: '',
  disciplines: [],
  statuses: [],
  sort: 'recent'
}
