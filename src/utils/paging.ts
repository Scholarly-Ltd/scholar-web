import type { PageQuery } from '@/@types/paging'

/**
 * The API's PageRequest body for list endpoints (POST, so search terms stay out of URLs).
 */
export function toPageRequest({ page, pageSize, search, sortBy, sortDesc }: PageQuery) {
  return {
    page,
    pageSize,
    search: search || undefined,
    sortBy,
    sortDesc: sortBy !== undefined && sortDesc,
  }
}
