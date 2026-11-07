import type { components } from '@/@types/api'
import { api } from '@/services/api-client'
import { unwrap } from '@/services/api-error'
import { toLookups } from '@/features/lookups'

export type IdCard = components['schemas']['IdCardDto']

/**
 * Whose cards to generate: a whole class, or narrowed to one section or one student.
 */
export interface IdCardRequest {
  // Super admins pick the institute; the API ignores it for everyone else.
  instituteId?: number
  classId: number
  section?: string
  studentId?: number
}

export const idCardsService = {
  // The class's sections that have students, by name.
  sections: (classId: number, instituteId?: number) =>
    unwrap(api.GET('/api/v1/reports/id-cards/sections', { params: { query: { classId, instituteId } } })),

  students: (classId: number, section?: string, instituteId?: number) =>
    unwrap(api.GET('/api/v1/reports/id-cards/students', { params: { query: { classId, section, instituteId } } })).then(toLookups),

  cards: ({ instituteId, classId, section, studentId }: IdCardRequest) =>
    unwrap(
      api.GET('/api/v1/reports/id-cards', {
        params: { query: { InstituteId: instituteId, ClassId: classId, Section: section, StudentId: studentId } },
      }),
    ),
}
