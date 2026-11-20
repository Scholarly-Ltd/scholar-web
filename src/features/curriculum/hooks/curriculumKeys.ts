// The curriculum changes rarely (an admin adds a board or grade now and then).
export const CURRICULUM_STALE_TIME = 5 * 60_000

export const curriculumKeys = {
  all: ['curriculum'] as const,
  boards: ['curriculum', 'boards'] as const,
  grades: (boardId: number | undefined) => ['curriculum', 'boards', boardId, 'grades'] as const,
  subjects: (boardId: number | undefined, gradeId: number | undefined) =>
    ['curriculum', 'boards', boardId, 'grades', gradeId, 'subjects'] as const,
  chapters: (curriculumId: number | undefined) => ['curriculum', curriculumId, 'chapters'] as const,
}
