import { api } from '@/services/api-client'
import { unwrap } from '@/services/api-error'
import { toFormData } from '@/services/form-data'
import { toLevel, toPastPaper, toSubject, type UploadPastPaperFields } from '../types/past-paper.types'

// Past papers are browsed examination board → grade → subject; the grades and subjects are those of the
// curriculum board the examination board follows.
export const pastPapersService = {
  boards: () => unwrap(api.GET('/api/v1/past-papers/boards')).then((boards) => boards.map(toLevel)),

  grades: (examBoardId: number) =>
    unwrap(api.GET('/api/v1/past-papers/boards/{examBoardId}/grades', { params: { path: { examBoardId } } })).then((grades) =>
      grades.map(toLevel),
    ),

  subjects: (examBoardId: number, gradeId: number) =>
    unwrap(
      api.GET('/api/v1/past-papers/boards/{examBoardId}/grades/{gradeId}/subjects', { params: { path: { examBoardId, gradeId } } }),
    ).then((subjects) => subjects.map(toSubject)),

  list: (examBoardId: number, curriculumId: number) =>
    unwrap(api.GET('/api/v1/past-papers', { params: { query: { examBoardId, curriculumId } } })).then((papers) => papers.map(toPastPaper)),

  // Multipart: the fields plus the PDF as "file".
  upload: (fields: UploadPastPaperFields, file: File) =>
    unwrap(
      api.POST('/api/v1/past-papers', {
        body: fields,
        bodySerializer: (body) => toFormData({ ...body, file }),
      }),
    ),

  remove: (id: number) => unwrap(api.DELETE('/api/v1/past-papers/{id}', { params: { path: { id } } })),
}
