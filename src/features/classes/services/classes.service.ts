import type { PageQuery } from '@/@types/paging'
import { api } from '@/services/api-client'
import { unwrap } from '@/services/api-error'
import { toPageRequest } from '@/utils/paging'
import type { SaveClassRequest } from '../types/class.types'

export const classesService = {
  list: (query: PageQuery) => unwrap(api.POST('/api/v1/classes', { body: toPageRequest(query) })),

  get: (id: number) => unwrap(api.GET('/api/v1/classes/{id}', { params: { path: { id } } })),

  // Creates the class, or updates it when the body has an id. The API takes its institute from its sections.
  save: (body: SaveClassRequest) => unwrap(api.PUT('/api/v1/classes', { body })),

  remove: (id: number) => unwrap(api.DELETE('/api/v1/classes/{id}', { params: { path: { id } } })),
}
