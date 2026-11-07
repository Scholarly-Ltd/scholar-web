import { useQuery } from '@tanstack/react-query'
import { curriculumService } from '../services/curriculum.service'
import { CURRICULUM_STALE_TIME, curriculumKeys } from './curriculumKeys'

/**
 * The subjects a board examines in one grade; waits until both are known.
 */
export function useSubjects(boardId: number | undefined, gradeId: number | undefined) {
  return useQuery({
    queryKey: curriculumKeys.subjects(boardId, gradeId),
    queryFn: () => curriculumService.subjects(boardId!, gradeId!),
    enabled: boardId !== undefined && gradeId !== undefined,
    staleTime: CURRICULUM_STALE_TIME,
  })
}
