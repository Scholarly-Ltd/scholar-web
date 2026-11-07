import type { PageQuery } from '@/@types/paging'

export const examGroupKeys = {
  all: ['exam-groups'] as const,
  list: (query: PageQuery) => [...examGroupKeys.all, 'list', query] as const,
}
