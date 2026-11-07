import { api } from '@/services/api-client'
import { unwrap } from '@/services/api-error'
import { toChapter, toCurriculumItem, toCurriculumSubject } from '../types/curriculum.types'

// The global curriculum, shared by every institute: boards → grades → subjects.
export const curriculumService = {
  boards: () => unwrap(api.GET('/api/v1/curriculum/boards')).then((boards) => boards.map(toCurriculumItem)),

  grades: (boardId: number) =>
    unwrap(api.GET('/api/v1/curriculum/boards/{boardId}/grades', { params: { path: { boardId } } })).then((grades) =>
      grades.map(toCurriculumItem),
    ),

  // Each subject comes with its curriculum: the board, grade and subject together, which chapters belong to.
  subjects: (boardId: number, gradeId: number) =>
    unwrap(api.GET('/api/v1/curriculum/boards/{boardId}/grades/{gradeId}/subjects', { params: { path: { boardId, gradeId } } })).then(
      (subjects) => subjects.map(toCurriculumSubject),
    ),

  // The curriculum's chapters, each with its topics.
  chapters: (curriculumId: number) =>
    unwrap(api.GET('/api/v1/curriculum/{curriculumId}/chapters', { params: { path: { curriculumId } } })).then((chapters) =>
      chapters.map(toChapter),
    ),
}
