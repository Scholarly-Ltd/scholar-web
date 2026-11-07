import type { PageQuery } from '@/@types/paging'

export const subjectKeys = {
  all: ['subjects'] as const,
  list: (query: PageQuery) => [...subjectKeys.all, 'list', query] as const,
}
