import type { components, paths } from '@/@types/api'

type ApiLookupItem = components['schemas']['LookupItem']
type ApiCurriculumSubject = components['schemas']['CurriculumSubjectDto']
type ApiPastPaper = components['schemas']['PastPaperDto']

/**
 * The [FromForm] fields of an upload; the PDF goes alongside them as "file".
 */
export type UploadPastPaperFields = Omit<
  NonNullable<paths['/api/v1/past-papers']['post']['requestBody']>['content']['multipart/form-data'],
  'file'
>

/**
 * An examination board or a grade. The API always fills these fields, but its OpenAPI document marks
 * every one optional, so the service converts each response once, here.
 */
export interface PastPaperLevel {
  id: number
  name: string
}

/**
 * A subject the board examines; its curriculum is what the papers are filed under.
 */
export interface PastPaperSubject {
  curriculumId: number
  subjectName: string
}

export interface PastPaper {
  id: number
  examBoardName: string
  title: string
  year: number | null
  fileUrl: string
  originalFileName: string
  createdAt: string
}

export const toLevel = (item: ApiLookupItem): PastPaperLevel => ({ id: item.id ?? 0, name: item.name ?? '' })

export const toSubject = (subject: ApiCurriculumSubject): PastPaperSubject => ({
  curriculumId: subject.curriculumId ?? 0,
  subjectName: subject.subjectName ?? '',
})

export const toPastPaper = (paper: ApiPastPaper): PastPaper => ({
  id: paper.id ?? 0,
  examBoardName: paper.examBoardName ?? '',
  title: paper.title ?? '',
  year: paper.year ?? null,
  fileUrl: paper.fileUrl ?? '',
  originalFileName: paper.originalFileName ?? '',
  createdAt: paper.createdAt ?? '',
})
