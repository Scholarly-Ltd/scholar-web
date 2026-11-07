import { keepPreviousData, useQuery } from '@tanstack/react-query'
import type { PageQuery } from '@/@types/paging'
import { subjectGroupsService } from '../services/subjectGroups.service'
import { subjectGroupKeys } from './subjectGroupKeys'

export function useSubjectGroups(query: PageQuery) {
  return useQuery({
    queryKey: subjectGroupKeys.list(query),
    queryFn: () => subjectGroupsService.list(query),
    // Keep showing the current page while the next one loads.
    placeholderData: keepPreviousData,
  })
}
