import { keepPreviousData, useQuery } from '@tanstack/react-query'
import type { PageQuery } from '@/@types/paging'
import { examGroupsService } from '../services/examGroups.service'
import { examGroupKeys } from './examGroupKeys'

export function useExamGroups(query: PageQuery) {
  return useQuery({
    queryKey: examGroupKeys.list(query),
    queryFn: () => examGroupsService.list(query),
    // Keep showing the current page while the next one loads.
    placeholderData: keepPreviousData,
  })
}
