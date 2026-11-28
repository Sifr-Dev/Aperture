import type { NeighbourLink, ProjectDetailResponse } from '#shared/types/project'

function toNeighbour(entry: { slug: string; name: string; reference: string }): NeighbourLink {
  return { slug: entry.slug, name: entry.name, reference: entry.reference }
}

export default defineEventHandler((event): ProjectDetailResponse => {
  const rawSlug = getRouterParam(event, 'slug')
  const slug = (rawSlug ?? '').toLowerCase()

  const ordered = [...getCatalogueEntries()].sort((a, b) => a.reference.localeCompare(b.reference))
  const index = ordered.findIndex((entry) => entry.slug === slug)

  if (index === -1) {
    throw createError({
      statusCode: 404,
      statusMessage: 'Catalogue entry not found',
      data: { slug }
    })
  }

  const project = ordered[index]!
  const previous = index > 0 ? ordered[index - 1]! : null
  const next = index < ordered.length - 1 ? ordered[index + 1]! : null

  setHeader(event, 'cache-control', 'public, max-age=60, s-maxage=300')

  return {
    project,
    previous: previous ? toNeighbour(previous) : null,
    next: next ? toNeighbour(next) : null
  }
})
