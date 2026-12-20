import type { paths } from '@/@types/api'
import type { PageQuery } from '@/@types/paging'
import { api } from '@/services/api-client'
import { unwrap } from '@/services/api-error'
import { toFormData } from '@/services/form-data'
import { toPageRequest } from '@/utils/paging'
import type { StudentFilters } from '../types/student.types'

type StudentFormBody = NonNullable<paths['/api/v1/students']['put']['requestBody']>['content']['multipart/form-data']

type PhotoField = 'StudentPhoto' | 'FatherPhoto' | 'MotherPhoto' | 'GuardianPhoto'

// The admission form's [FromForm] fields; the photos go alongside them as files.
export type StudentFields = Omit<StudentFormBody, PhotoField>

export type StudentPhotos = Partial<Record<PhotoField, File | null>>

export const studentsService = {
  list: (query: PageQuery, filters: StudentFilters) =>
    unwrap(
      api.POST('/api/v1/students', {
        body: { ...toPageRequest(query), classId: filters.classId, sectionId: filters.sectionId, isActive: filters.isActive },
      }),
    ),

  // The last admission and roll numbers used, to suggest the next ones.
  admissionDefaults: () => unwrap(api.GET('/api/v1/students/admission-defaults')),

  // Multipart. Registers the student, or updates them when the fields have an Id; new photos
  // replace old ones.
  save: (fields: StudentFields, photos: StudentPhotos) =>
    unwrap(
      api.PUT('/api/v1/students', {
        body: fields,
        bodySerializer: (body) => toFormData({ ...body, ...photos }),
      }),
    ),

  activate: (id: number) => unwrap(api.POST('/api/v1/students/{id}/activate', { params: { path: { id } } })),

  deactivate: (id: number) => unwrap(api.POST('/api/v1/students/{id}/deactivate', { params: { path: { id } } })),
}
