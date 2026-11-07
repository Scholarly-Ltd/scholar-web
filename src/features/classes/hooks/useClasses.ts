import { keepPreviousData, useQuery } from '@tanstack/react-query'
import type { PageQuery } from '@/@types/paging'
import { classesService } from '../services/classes.service'
import { classKeys } from './classKeys'

export function useClasses(query: PageQuery) {
  return useQuery({
    queryKey: classKeys.list(query),
    queryFn: () => classesService.list(query),
    // Keep showing the current page while the next one loads.
    placeholderData: keepPreviousData,
  })
}
