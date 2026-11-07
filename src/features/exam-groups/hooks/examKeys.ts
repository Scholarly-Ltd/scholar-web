import type { PageQuery } from '@/@types/paging'

export const examKeys = {
  all: ['exams'] as const,
  list: (groupId: number, query: PageQuery) => [...examKeys.all, 'list', groupId, query] as const,
  detail: (id: number | undefined) => [...examKeys.all, 'detail', id] as const,
}
