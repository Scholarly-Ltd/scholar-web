import { keepPreviousData, useQuery } from '@tanstack/react-query'
import type { PageQuery } from '@/@types/paging'
import { institutesService } from '../services/institutes.service'
import { instituteKeys } from './instituteKeys'

export function useInstitutes(query: PageQuery) {
  return useQuery({
    queryKey: instituteKeys.list(query),
    queryFn: () => institutesService.list(query),
    // Keep showing the current page while the next one loads.
    placeholderData: keepPreviousData,
  })
}
