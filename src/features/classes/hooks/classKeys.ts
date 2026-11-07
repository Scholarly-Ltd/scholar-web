import type { PageQuery } from '@/@types/paging'

export const classKeys = {
  all: ['classes'] as const,
  list: (query: PageQuery) => [...classKeys.all, 'list', query] as const,
}
