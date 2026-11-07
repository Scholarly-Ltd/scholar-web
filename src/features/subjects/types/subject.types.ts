import type { components } from '@/@types/api'

export type InstituteSubjectListItem = components['schemas']['InstituteSubjectListItem']

export type SaveSubjectRequest = components['schemas']['SaveInstituteSubjectRequest']

/**
 * The API's SubjectType values. It sends and accepts the name.
 */
export const SUBJECT_TYPES = ['Theory', 'Practical'] as const satisfies readonly components['schemas']['SubjectType'][]
