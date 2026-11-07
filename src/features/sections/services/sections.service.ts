import type { PageQuery } from '@/@types/paging'
import { api } from '@/services/api-client'
import { unwrap } from '@/services/api-error'
import { toPageRequest } from '@/utils/paging'
import type { SaveSectionRequest } from '../types/section.types'

export const sectionsService = {
  list: (query: PageQuery) => unwrap(api.POST('/api/v1/sections', { body: toPageRequest(query) })),

  // Creates the section, or updates it when the body has an id.
  save: (body: SaveSectionRequest) => unwrap(api.PUT('/api/v1/sections', { body })),

  remove: (id: number) => unwrap(api.DELETE('/api/v1/sections/{id}', { params: { path: { id } } })),
}
