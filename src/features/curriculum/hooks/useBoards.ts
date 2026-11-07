import { useQuery } from '@tanstack/react-query'
import { curriculumService } from '../services/curriculum.service'
import { CURRICULUM_STALE_TIME, curriculumKeys } from './curriculumKeys'

/**
 * The examination boards a paper can be generated for.
 */
export function useBoards() {
  return useQuery({
    queryKey: curriculumKeys.boards,
    queryFn: curriculumService.boards,
    staleTime: CURRICULUM_STALE_TIME,
  })
}
