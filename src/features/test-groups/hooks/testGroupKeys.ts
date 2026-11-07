import type { PageQuery } from '@/@types/paging'

export const testGroupKeys = {
  all: ['test-groups'] as const,
  list: (query: PageQuery) => [...testGroupKeys.all, 'list', query] as const,
}
