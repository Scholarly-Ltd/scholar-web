import { useQuery } from '@tanstack/react-query'
import { lookupsService } from '../services/lookups.service'
import { lookupKeys } from './lookupKeys'

/**
 * Classes of one institute (a super admin picks it), or of the caller's own institute.
 */
export function useClassOptions(instituteId?: number, enabled = true) {
  return useQuery({
    queryKey: lookupKeys.classes(instituteId),
    queryFn: () => lookupsService.classes(instituteId),
    enabled,
    staleTime: 5 * 60_000,
  })
}
