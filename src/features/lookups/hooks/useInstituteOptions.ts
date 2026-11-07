import { useQuery } from '@tanstack/react-query'
import { lookupsService } from '../services/lookups.service'
import { lookupKeys } from './lookupKeys'

/**
 * Institute dropdown options; only super admins may load them.
 */
export function useInstituteOptions(enabled: boolean) {
  return useQuery({
    queryKey: lookupKeys.institutes,
    queryFn: lookupsService.institutes,
    enabled,
    staleTime: 5 * 60_000,
  })
}
