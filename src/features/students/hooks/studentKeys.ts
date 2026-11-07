import type { PageQuery } from '@/@types/paging'
import type { StudentFilters } from '../types/student.types'

export const studentKeys = {
  all: ['students'] as const,
  list: (query: PageQuery, filters: StudentFilters) => [...studentKeys.all, 'list', query, filters] as const,
}
