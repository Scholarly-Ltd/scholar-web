import type { PageQuery } from '@/@types/paging'
import { api } from '@/services/api-client'
import { unwrap } from '@/services/api-error'
import { toPageRequest } from '@/utils/paging'
import type { SaveExamRequest } from '../types/examGroup.types'

// An exam group's exams. Created under the group; read, updated and deleted by their own id.
export const examsService = {
  list: (groupId: number, query: PageQuery) =>
    unwrap(api.POST('/api/v1/exam-groups/{groupId}/exams', { params: { path: { groupId } }, body: toPageRequest(query) })),

  get: (id: number) => unwrap(api.GET('/api/v1/exams/{id}', { params: { path: { id } } })),

  // Its class and sections must be the group's institute's.
  create: (groupId: number, body: SaveExamRequest) =>
    unwrap(api.POST('/api/v1/exam-groups/{groupId}/exams/create', { params: { path: { groupId } }, body })),

  update: (id: number, body: SaveExamRequest) => unwrap(api.PUT('/api/v1/exams/{id}', { params: { path: { id } }, body })),

  remove: (id: number) => unwrap(api.DELETE('/api/v1/exams/{id}', { params: { path: { id } } })),
}
