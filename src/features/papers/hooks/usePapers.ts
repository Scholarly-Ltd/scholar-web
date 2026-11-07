import { keepPreviousData, useInfiniteQuery } from '@tanstack/react-query'
import { papersService } from '../services/papers.service'
import { paperKeys } from './paperKeys'

// A multiple of the grid's 2, 3 and 4 columns, so each batch ends on a full row.
const BATCH_SIZE = 24

/**
 * Saved papers, newest first, loaded a batch at a time as the list is scrolled.
 */
export function usePapers(search: string) {
  return useInfiniteQuery({
    queryKey: paperKeys.list(search),
    queryFn: ({ pageParam }) => papersService.list({ page: pageParam, pageSize: BATCH_SIZE, search, sortDesc: false }),
    initialPageParam: 1,
    getNextPageParam: (lastPage, pages) => (pages.length * BATCH_SIZE < (lastPage.totalCount ?? 0) ? pages.length + 1 : undefined),
    // Keep showing the current results while a new search loads.
    placeholderData: keepPreviousData,
  })
}
