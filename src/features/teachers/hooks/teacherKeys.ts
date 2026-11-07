import type { PageQuery } from '@/@types/paging'

export const teacherKeys = {
  all: ['teachers'] as const,
  list: (query: PageQuery) => [...teacherKeys.all, 'list', query] as const,
  detail: (id: string) => [...teacherKeys.all, 'detail', id] as const,
}
