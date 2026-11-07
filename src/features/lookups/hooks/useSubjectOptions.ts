import { useQuery } from '@tanstack/react-query'
import { lookupsService } from '../services/lookups.service'
import { lookupKeys } from './lookupKeys'

/**
 * Subjects of one institute (a super admin picks it), or of the caller's own institute.
 */
export function useSubjectOptions(instituteId?: number, enabled = true) {
  return useQuery({
    queryKey: lookupKeys.subjects(instituteId),
    queryFn: () => lookupsService.subjects(instituteId),
    enabled,
    staleTime: 5 * 60_000,
  })
}
