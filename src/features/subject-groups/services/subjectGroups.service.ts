import type { PageQuery } from '@/@types/paging'
import { api } from '@/services/api-client'
import { unwrap } from '@/services/api-error'
import { toPageRequest } from '@/utils/paging'
import type { SaveSubjectGroupRequest } from '../types/subjectGroup.types'

export const subjectGroupsService = {
  list: (query: PageQuery) => unwrap(api.POST('/api/v1/subject-groups', { body: toPageRequest(query) })),

  get: (id: number) => unwrap(api.GET('/api/v1/subject-groups/{id}', { params: { path: { id } } })),

  // Creates the subject group, or updates it when the body has an id.
  save: (body: SaveSubjectGroupRequest) => unwrap(api.PUT('/api/v1/subject-groups', { body })),

  remove: (id: number) => unwrap(api.DELETE('/api/v1/subject-groups/{id}', { params: { path: { id } } })),
}
