export interface PagedResult<T> {
  // Null in the API's schema; the table treats it as no rows.
  items: T[] | null
  page?: number
  pageSize?: number
  totalCount?: number
  totalPages?: number
}

/**
 * What a list screen asks the API for: page, search and sort. Used as part of query keys.
 */
export interface PageQuery {
  page: number
  pageSize: number
  search: string
  sortBy?: string
  sortDesc: boolean
}
