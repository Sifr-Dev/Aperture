import { computeFacets } from '#shared/utils/catalogue'
import { DEFAULT_QUERY, type CatalogueResponse } from '#shared/types/project'

export default defineEventHandler((event): CatalogueResponse => {
  const dataset = getCatalogueDataset()
  setHeader(event, 'cache-control', 'public, max-age=60, s-maxage=300')

  return {
    updated: dataset.updated,
    total: dataset.projects.length,
    projects: dataset.projects,
    facets: computeFacets(dataset.projects, DEFAULT_QUERY)
  }
})
