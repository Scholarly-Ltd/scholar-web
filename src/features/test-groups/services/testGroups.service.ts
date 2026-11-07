import type { PageQuery } from '@/@types/paging'
import { api } from '@/services/api-client'
import { unwrap } from '@/services/api-error'
import { toPageRequest } from '@/utils/paging'
import type { SaveTestGroupRequest, SaveTestGroupTestRequest } from '../types/testGroup.types'

export const testGroupsService = {
  list: (query: PageQuery) => unwrap(api.POST('/api/v1/test-groups', { body: toPageRequest(query) })),

  get: (id: number) => unwrap(api.GET('/api/v1/test-groups/{id}', { params: { path: { id } } })),

  // Creates the test group, or updates it when the body has an id.
  save: (body: SaveTestGroupRequest) => unwrap(api.PUT('/api/v1/test-groups', { body })),

  remove: (id: number) => unwrap(api.DELETE('/api/v1/test-groups/{id}', { params: { path: { id } } })),

  // A subject group's sections and subjects, ticked (with marks) where its test in this group includes them.
  test: (id: number, subjectGroupId: number) =>
    unwrap(api.GET('/api/v1/test-groups/{id}/tests/{subjectGroupId}', { params: { path: { id, subjectGroupId } } })),

  // Adds or replaces the subject group's test; nothing ticked removes it.
  saveTest: (id: number, subjectGroupId: number, body: SaveTestGroupTestRequest) =>
    unwrap(api.PUT('/api/v1/test-groups/{id}/tests/{subjectGroupId}', { params: { path: { id, subjectGroupId } }, body })),
}
