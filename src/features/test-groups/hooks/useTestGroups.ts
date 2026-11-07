import { keepPreviousData, useQuery } from '@tanstack/react-query'
import type { PageQuery } from '@/@types/paging'
import { testGroupsService } from '../services/testGroups.service'
import { testGroupKeys } from './testGroupKeys'

export function useTestGroups(query: PageQuery) {
  return useQuery({
    queryKey: testGroupKeys.list(query),
    queryFn: () => testGroupsService.list(query),
    // Keep showing the current page while the next one loads.
    placeholderData: keepPreviousData,
  })
}
