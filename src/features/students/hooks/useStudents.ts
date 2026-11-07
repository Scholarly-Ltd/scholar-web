import { keepPreviousData, useQuery } from '@tanstack/react-query'
import type { PageQuery } from '@/@types/paging'
import { studentsService } from '../services/students.service'
import type { StudentFilters } from '../types/student.types'
import { studentKeys } from './studentKeys'

export function useStudents(query: PageQuery, filters: StudentFilters) {
  return useQuery({
    queryKey: studentKeys.list(query, filters),
    queryFn: () => studentsService.list(query, filters),
    placeholderData: keepPreviousData,
  })
}
