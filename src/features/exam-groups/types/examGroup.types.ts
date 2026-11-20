import type { components } from '@/@types/api'

export type ExamGroupListItem = components['schemas']['ExamGroupListItem']

export type SaveExamGroupRequest = components['schemas']['SaveExamGroupRequest']

export type SaveExamRequest = components['schemas']['SaveExamRequest']

/**
 * The API's ExamType values. It sends and accepts the name.
 */
export const EXAM_TYPES = [
  'GeneralPurpose',
  'SchoolBased',
  'CollegeBased',
  'GpaGrading',
] as const satisfies readonly components['schemas']['ExamType'][]

export type ExamListItem = components['schemas']['ExamListItem']

export type Exam = components['schemas']['ExamDto']
