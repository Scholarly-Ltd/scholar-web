import type { paths } from '@/@types/api'
import type { PageQuery } from '@/@types/paging'
import { api } from '@/services/api-client'
import { unwrap } from '@/services/api-error'
import { toFormData } from '@/services/form-data'
import { toPageRequest } from '@/utils/paging'

type InstituteFormBody = NonNullable<paths['/api/v1/institutes']['put']['requestBody']>['content']['multipart/form-data']

// The [FromForm] fields; the logo goes alongside them as a file.
export type InstituteFields = Omit<InstituteFormBody, 'logo'>

export const institutesService = {
  list: (query: PageQuery) => unwrap(api.POST('/api/v1/institutes', { body: toPageRequest(query) })),

  get: (id: number) => unwrap(api.GET('/api/v1/institutes/{id}', { params: { path: { id } } })),

  // Multipart. Creates the institute and its admin account, or updates them when the fields
  // have an Id; an update keeps the current logo and password unless new ones are sent.
  save: (fields: InstituteFields, logo: File | null) =>
    unwrap(
      api.PUT('/api/v1/institutes', {
        body: fields,
        bodySerializer: (body) => toFormData({ ...body, logo }),
      }),
    ),

  activate: (id: number) => unwrap(api.POST('/api/v1/institutes/{id}/activate', { params: { path: { id } } })),

  deactivate: (id: number) => unwrap(api.POST('/api/v1/institutes/{id}/deactivate', { params: { path: { id } } })),
}
