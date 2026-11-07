import { useQuery } from '@tanstack/react-query'
import { lookupsService } from '../services/lookups.service'
import { lookupKeys } from './lookupKeys'

/**
 * Sections of one class, or every section when no class is given.
 */
export function useSectionOptions(classId?: number, enabled = true) {
  return useQuery({
    queryKey: classId ? lookupKeys.classSections(classId) : lookupKeys.sections(),
    queryFn: () => (classId ? lookupsService.classSections(classId) : lookupsService.sections()),
    enabled,
    staleTime: 5 * 60_000,
  })
}
