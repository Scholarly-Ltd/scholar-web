import type { PageQuery } from '@/@types/paging'

export const instituteKeys = {
  all: ['institutes'] as const,
  list: (query: PageQuery) => [...instituteKeys.all, 'list', query] as const,
}
