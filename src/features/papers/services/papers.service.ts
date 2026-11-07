import type { PageQuery } from '@/@types/paging'
import { api } from '@/services/api-client'
import { unwrap } from '@/services/api-error'
import { toPageRequest } from '@/utils/paging'

export const papersService = {
  list: (query: PageQuery) => unwrap(api.POST('/api/v1/papers', { body: toPageRequest(query) })),

  remove: (id: number) => unwrap(api.DELETE('/api/v1/papers/{id}', { params: { path: { id } } })),
}
