import { useQuery } from '@tanstack/react-query'
import { lookupsService } from '../services/lookups.service'
import { lookupKeys } from './lookupKeys'

/**
 * The curriculum's grades (9th, 10th, …), the same for every institute; not an institute's classes.
 */
export function useGradeOptions() {
  return useQuery({
    queryKey: lookupKeys.grades,
    queryFn: lookupsService.grades,
    staleTime: 30 * 60_000,
  })
}
