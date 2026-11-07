import { keepPreviousData, useQuery } from '@tanstack/react-query'
import type { PageQuery } from '@/@types/paging'
import { subjectsService } from '../services/subjects.service'
import { subjectKeys } from './subjectKeys'

export function useSubjects(query: PageQuery) {
  return useQuery({
    queryKey: subjectKeys.list(query),
    queryFn: () => subjectsService.list(query),
    // Keep showing the current page while the next one loads.
    placeholderData: keepPreviousData,
  })
}
