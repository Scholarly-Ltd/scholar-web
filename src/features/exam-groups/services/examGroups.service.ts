import type { PageQuery } from '@/@types/paging'
import { api } from '@/services/api-client'
import { unwrap } from '@/services/api-error'
import { toPageRequest } from '@/utils/paging'
import type { SaveExamGroupRequest } from '../types/examGroup.types'

export const examGroupsService = {
  list: (query: PageQuery) => unwrap(api.POST('/api/v1/exam-groups', { body: toPageRequest(query) })),

  get: (id: number) => unwrap(api.GET('/api/v1/exam-groups/{id}', { params: { path: { id } } })),

  // Creates the exam group, or updates it when the body has an id.
  save: (body: SaveExamGroupRequest) => unwrap(api.PUT('/api/v1/exam-groups', { body })),

  remove: (id: number) => unwrap(api.DELETE('/api/v1/exam-groups/{id}', { params: { path: { id } } })),
}
