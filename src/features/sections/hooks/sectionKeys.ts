import type { PageQuery } from '@/@types/paging'

export const sectionKeys = {
  all: ['sections'] as const,
  list: (query: PageQuery) => [...sectionKeys.all, 'list', query] as const,
}
