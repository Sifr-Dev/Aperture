import type { CatalogueResponse, ProjectDetailResponse } from '#shared/types/project'

/**
 * Thin typed client over the internal HTTP API. Using `useRequestFetch` means
 * SSR forwards the incoming request headers (cookies, host) instead of making a
 * loopback call with no context.
 */
export function useCatalogueApi() {
  const request = useRequestFetch()

  return {
    list(): Promise<CatalogueResponse> {
      return request<CatalogueResponse>('/api/projects')
    },
    detail(slug: string): Promise<ProjectDetailResponse> {
      return request<ProjectDetailResponse>(`/api/projects/${encodeURIComponent(slug)}`)
    }
  }
}
