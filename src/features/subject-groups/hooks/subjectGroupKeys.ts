import type { PageQuery } from '@/@types/paging'

export const subjectGroupKeys = {
  all: ['subject-groups'] as const,
  list: (query: PageQuery) => [...subjectGroupKeys.all, 'list', query] as const,
}
