import type { components } from '@/@types/api'
import { api } from '@/services/api-client'
import { unwrap } from '@/services/api-error'

/**
 * One choice in a lookup list. The API always sends both fields, but its OpenAPI document marks them
 * optional and nullable, so each list is converted once, here, and the dropdowns get plain values.
 */
export interface Lookup {
  id: number
  name: string
}

export const toLookups = (items: components['schemas']['LookupItem'][]): Lookup[] =>
  items.map((item) => ({ id: item.id ?? 0, name: item.name ?? '' }))

// Without an institute, each list is the caller's own institute (every institute for a super admin).
export const lookupsService = {
  institutes: () => unwrap(api.GET('/api/v1/lookups/institutes')).then(toLookups),

  classes: (instituteId?: number) => unwrap(api.GET('/api/v1/lookups/classes', { params: { query: { instituteId } } })).then(toLookups),

  sections: (instituteId?: number) => unwrap(api.GET('/api/v1/lookups/sections', { params: { query: { instituteId } } })).then(toLookups),

  classSections: (classId: number) =>
    unwrap(api.GET('/api/v1/lookups/classes/{classId}/sections', { params: { path: { classId } } })).then(toLookups),

  subjects: (instituteId?: number) =>
    unwrap(api.GET('/api/v1/lookups/institute-subjects', { params: { query: { instituteId } } })).then(toLookups),

  // The curriculum's grades and subjects, shared by every institute (what teachers are assigned).
  grades: () => unwrap(api.GET('/api/v1/lookups/grades')).then(toLookups),

  curriculumSubjects: () => unwrap(api.GET('/api/v1/lookups/subjects')).then(toLookups),

  subjectGroups: (instituteId?: number) =>
    unwrap(api.GET('/api/v1/lookups/subject-groups', { params: { query: { instituteId } } })).then(toLookups),
}
