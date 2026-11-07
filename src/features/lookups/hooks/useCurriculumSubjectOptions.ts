import { useQuery } from '@tanstack/react-query'
import { lookupsService } from '../services/lookups.service'
import { lookupKeys } from './lookupKeys'

/**
 * The curriculum's subjects, the same for every institute; useSubjectOptions has an institute's own.
 */
export function useCurriculumSubjectOptions() {
  return useQuery({
    queryKey: lookupKeys.curriculumSubjects,
    queryFn: lookupsService.curriculumSubjects,
    staleTime: 30 * 60_000,
  })
}
