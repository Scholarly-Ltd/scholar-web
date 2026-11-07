import type { components } from '@/@types/api'

type ApiLookupItem = components['schemas']['LookupItem']
type ApiCurriculumSubject = components['schemas']['CurriculumSubjectDto']
type ApiChapter = components['schemas']['ChapterDto']

/**
 * The curriculum as the app uses it. The API always fills these fields, but its OpenAPI document
 * marks every one optional or nullable, so the service converts each response once, here, and the
 * pages work with plain values.
 */
export interface CurriculumItem {
  id: number
  name: string
}

export interface CurriculumSubject {
  curriculumId: number
  subjectId: number
  subjectName: string
}

export interface Topic {
  id: number
  number: string
  name: string
}

export interface Chapter {
  id: number
  number: number
  name: string
  topics: Topic[]
}

export const toCurriculumItem = (item: ApiLookupItem): CurriculumItem => ({ id: item.id ?? 0, name: item.name ?? '' })

export const toCurriculumSubject = (subject: ApiCurriculumSubject): CurriculumSubject => ({
  curriculumId: subject.curriculumId ?? 0,
  subjectId: subject.subjectId ?? 0,
  subjectName: subject.subjectName ?? '',
})

export const toChapter = (chapter: ApiChapter): Chapter => ({
  id: chapter.id ?? 0,
  number: chapter.number ?? 0,
  name: chapter.name ?? '',
  topics: (chapter.topics ?? []).map((topic) => ({ id: topic.id ?? 0, number: topic.number ?? '', name: topic.name ?? '' })),
})
