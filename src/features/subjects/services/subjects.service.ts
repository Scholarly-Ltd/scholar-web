import type { PageQuery } from '@/@types/paging'
import { api } from '@/services/api-client'
import { unwrap } from '@/services/api-error'
import { toPageRequest } from '@/utils/paging'
import type { SaveSubjectRequest } from '../types/subject.types'

export const subjectsService = {
  list: (query: PageQuery) => unwrap(api.POST('/api/v1/institute-subjects', { body: toPageRequest(query) })),

  get: (id: number) => unwrap(api.GET('/api/v1/institute-subjects/{id}', { params: { path: { id } } })),

  // Creates the subject, or updates it when the body has an id.
  save: (body: SaveSubjectRequest) => unwrap(api.PUT('/api/v1/institute-subjects', { body })),

  remove: (id: number) => unwrap(api.DELETE('/api/v1/institute-subjects/{id}', { params: { path: { id } } })),
}
