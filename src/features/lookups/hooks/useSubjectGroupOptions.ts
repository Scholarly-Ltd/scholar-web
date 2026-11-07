import { useQuery } from '@tanstack/react-query'
import { lookupsService } from '../services/lookups.service'
import { lookupKeys } from './lookupKeys'

/**
 * Subject groups of one institute (a super admin picks it), or of the caller's own institute.
 */
export function useSubjectGroupOptions(instituteId?: number, enabled = true) {
  return useQuery({
    queryKey: lookupKeys.subjectGroups(instituteId),
    queryFn: () => lookupsService.subjectGroups(instituteId),
    enabled,
    staleTime: 5 * 60_000,
  })
}
