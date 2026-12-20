import { useQuery } from '@tanstack/react-query'
import { toSlug } from '@/utils/format'
import { pastPapersService } from '../services/past-papers.service'
import { PAST_PAPER_LEVELS_STALE_TIME, pastPaperKeys } from './pastPaperKeys'

export function usePastPaperBoards() {
  return useQuery({
    queryKey: pastPaperKeys.boards,
    queryFn: pastPapersService.boards,
    staleTime: PAST_PAPER_LEVELS_STALE_TIME,
  })
}

/**
 * The grades an examination board examines; waits until the board is known.
 */
export function usePastPaperGrades(examBoardId: number | undefined) {
  return useQuery({
    queryKey: pastPaperKeys.grades(examBoardId),
    queryFn: () => pastPapersService.grades(examBoardId!),
    enabled: examBoardId !== undefined,
    staleTime: PAST_PAPER_LEVELS_STALE_TIME,
  })
}

/**
 * The subjects an examination board examines in one grade; waits until both are known.
 */
export function usePastPaperSubjects(examBoardId: number | undefined, gradeId: number | undefined) {
  return useQuery({
    queryKey: pastPaperKeys.subjects(examBoardId, gradeId),
    queryFn: () => pastPapersService.subjects(examBoardId!, gradeId!),
    enabled: examBoardId !== undefined && gradeId !== undefined,
    staleTime: PAST_PAPER_LEVELS_STALE_TIME,
  })
}

interface PastPaperSlugs {
  board: string
  grade?: string
  subject?: string
}

/**
 * Resolves the board, grade and subject a Past Papers URL names by slug (/past-papers/lahore-board/10th/physics),
 * loading each level only once the one above it is found.
 */
export function usePastPaperPath({ board: boardSlug, grade: gradeSlug, subject: subjectSlug }: PastPaperSlugs) {
  const boards = usePastPaperBoards()
  const board = boards.data?.find((item) => toSlug(item.name) === boardSlug)

  const grades = usePastPaperGrades(gradeSlug !== undefined ? board?.id : undefined)
  const grade = grades.data?.find((item) => toSlug(item.name) === gradeSlug)

  const subjects = usePastPaperSubjects(subjectSlug !== undefined ? board?.id : undefined, grade?.id)
  const subject = subjects.data?.find((item) => toSlug(item.subjectName) === subjectSlug)

  const levels = [
    { name: 'Board', slug: boardSlug, query: boards, found: board },
    { name: 'Grade', slug: gradeSlug, query: grades, found: grade },
    { name: 'Subject', slug: subjectSlug, query: subjects, found: subject },
  ].filter((level) => level.slug !== undefined)

  // The first level that failed, is loading or matched nothing decides; later ones wait for it.
  const blocking = levels.find((level) => !level.found)

  return {
    board,
    grade,
    subject,
    isPending: blocking !== undefined && blocking.query.isPending && !blocking.query.error,
    error: blocking?.query.error ?? null,
    // "Grade" when the URL names a grade the board doesn't examine.
    notFound: blocking !== undefined && blocking.query.isSuccess ? blocking.name : null,
  }
}
