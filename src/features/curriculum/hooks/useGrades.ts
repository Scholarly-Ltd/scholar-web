import { useQuery } from '@tanstack/react-query'
import { curriculumService } from '../services/curriculum.service'
import { CURRICULUM_STALE_TIME, curriculumKeys } from './curriculumKeys'

/**
 * The grades a board examines; waits until the board is known.
 */
export function useGrades(boardId: number | undefined) {
  return useQuery({
    queryKey: curriculumKeys.grades(boardId),
    queryFn: () => curriculumService.grades(boardId!),
    enabled: boardId !== undefined,
    staleTime: CURRICULUM_STALE_TIME,
  })
}
