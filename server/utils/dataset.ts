import raw from '../data/projects.json'
import { parseCatalogueDataset } from '#shared/utils/catalogue'
import type { CatalogueDataset, CatalogueEntry } from '#shared/types/project'

/**
 * The JSON document is validated once per server process. A bad dataset throws
 * here, which fails the first request and the build-time prerender instead of
 * silently serving an empty catalogue.
 */
const dataset: CatalogueDataset = parseCatalogueDataset(raw)

export function getCatalogueDataset(): CatalogueDataset {
  return dataset
}

export function getCatalogueEntries(): CatalogueEntry[] {
  return dataset.projects
}

export function findCatalogueEntry(slug: string): CatalogueEntry | undefined {
  return dataset.projects.find((entry) => entry.slug === slug)
}
