import type { PageQuery } from '@/@types/paging'
import { api } from '@/services/api-client'
import { unwrap } from '@/services/api-error'
import { toPageRequest } from '@/utils/paging'
import type { SaveTeacherRequest } from '../types/teacher.types'

// A teacher's id is their user account's id (a GUID string), not a number.
export const teachersService = {
  list: (query: PageQuery) => unwrap(api.POST('/api/v1/teachers', { body: toPageRequest(query) })),

  get: (id: string) => unwrap(api.GET('/api/v1/teachers/{id}', { params: { path: { id } } })),

  // Adds the teacher, or updates the one `body.id` names.
  save: (body: SaveTeacherRequest) => unwrap(api.PUT('/api/v1/teachers', { body })),

  remove: (id: string) => unwrap(api.DELETE('/api/v1/teachers/{id}', { params: { path: { id } } })),
}
