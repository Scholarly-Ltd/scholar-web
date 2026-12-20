// Boards, grades and subjects change rarely (a super admin adds one now and then).
export const PAST_PAPER_LEVELS_STALE_TIME = 5 * 60_000

export const pastPaperKeys = {
  all: ['past-papers'] as const,
  boards: ['past-papers', 'boards'] as const,
  grades: (examBoardId: number | undefined) => ['past-papers', 'boards', examBoardId, 'grades'] as const,
  subjects: (examBoardId: number | undefined, gradeId: number | undefined) =>
    ['past-papers', 'boards', examBoardId, 'grades', gradeId, 'subjects'] as const,
  papers: ['past-papers', 'papers'] as const,
  list: (examBoardId: number | undefined, curriculumId: number | undefined) =>
    ['past-papers', 'papers', examBoardId, curriculumId] as const,
}
