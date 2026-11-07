import { useQuery } from '@tanstack/react-query'
import { lookupsService } from '../services/lookups.service'
import { lookupKeys } from './lookupKeys'

/**
 * Sections of one institute (a super admin picks it), or of the caller's own institute when
 * no id is given.
 */
export function useInstituteSectionOptions(instituteId: number | undefined, enabled = true) {
  return useQuery({
    queryKey: lookupKeys.sections(instituteId),
    queryFn: () => lookupsService.sections(instituteId),
    enabled,
    staleTime: 5 * 60_000,
  })
}
