import type { components } from '@/@types/api'

export type StudentListItem = components['schemas']['StudentListItem']

/**
 * The API's Gender values. It sends and accepts the name.
 */
export const GENDERS = ['Male', 'Female', 'Other'] as const satisfies readonly components['schemas']['Gender'][]

/**
 * The API's GuardianType values. It sends and accepts the name.
 */
export const GUARDIAN_TYPES = ['Father', 'Mother', 'Other'] as const satisfies readonly components['schemas']['GuardianType'][]

// Free-text fields on the API; these are the choices the admission form offers (as the MVC app did).
export const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']
export const RELIGIONS: readonly [string, ...string[]] = ['Islam', 'Christianity', 'Hinduism', 'Sikhism', 'Other']
export const STUDENT_CATEGORIES = ['New', 'Old', 'Orphan', 'Staff Child', 'Scholarship']
export const CONCESSION_TYPES = ['None', 'Sibling', 'Merit', 'Staff', 'Financial']

export const STUDENT_FILTER_KEYS = ['classId', 'sectionId', 'status'] as const

export type StudentFilterKey = (typeof STUDENT_FILTER_KEYS)[number]

export interface StudentFilters {
  classId?: number
  sectionId?: number
  isActive?: boolean
}
