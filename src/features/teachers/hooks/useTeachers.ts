import { keepPreviousData, useQuery } from '@tanstack/react-query'
import type { PageQuery } from '@/@types/paging'
import { teachersService } from '../services/teachers.service'
import { teacherKeys } from './teacherKeys'

export function useTeachers(query: PageQuery) {
  return useQuery({
    queryKey: teacherKeys.list(query),
    queryFn: () => teachersService.list(query),
    // Keep showing the current page while the next one loads.
    placeholderData: keepPreviousData,
  })
}
