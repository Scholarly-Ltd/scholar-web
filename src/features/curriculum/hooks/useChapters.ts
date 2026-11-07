import { useQuery } from '@tanstack/react-query'
import { toSlug } from '@/utils/format'
import { curriculumService } from '../services/curriculum.service'
import { CURRICULUM_STALE_TIME, curriculumKeys } from './curriculumKeys'
import { useBoards } from './useBoards'
import { useGrades } from './useGrades'
import { useSubjects } from './useSubjects'

/**
 * A curriculum's chapters, each with its topics; waits until the curriculum is known.
 */
export function useChapters(curriculumId: number | undefined) {
  return useQuery({
    queryKey: curriculumKeys.chapters(curriculumId),
    queryFn: () => curriculumService.chapters(curriculumId!),
    enabled: curriculumId !== undefined,
    staleTime: CURRICULUM_STALE_TIME,
  })
}

interface CurriculumSlugs {
  board?: string
  grade?: string
  subject?: string
}

/**
 * Finds the board, grade and subject named in a Generate Paper URL (/generate-paper/pectaa/9th/physics),
 * so the URL shows names, not ids. Only the levels given are looked up. The lists are usually
 * cached from the earlier steps; on a fresh load they're fetched in turn.
 */
export function useCurriculumPath({ board: boardSlug, grade: gradeSlug, subject: subjectSlug }: CurriculumSlugs) {
  const boards = useBoards()
  const board = boards.data?.find((item) => toSlug(item.name) === boardSlug)

  const grades = useGrades(gradeSlug !== undefined ? board?.id : undefined)
  const grade = grades.data?.find((item) => toSlug(item.name) === gradeSlug)

  const subjects = useSubjects(subjectSlug !== undefined ? board?.id : undefined, grade?.id)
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
    // "Grade" when the URL names a grade the board doesn't have.
    notFound: blocking !== undefined && blocking.query.isSuccess ? blocking.name : null,
    retry: () => blocking?.query.refetch(),
  }
}
