import { keepPreviousData, useQuery } from '@tanstack/react-query'
import type { PageQuery } from '@/@types/paging'
import { sectionsService } from '../services/sections.service'
import { sectionKeys } from './sectionKeys'

export function useSections(query: PageQuery) {
  return useQuery({
    queryKey: sectionKeys.list(query),
    queryFn: () => sectionsService.list(query),
    // Keep showing the current page while the next one loads.
    placeholderData: keepPreviousData,
  })
}
