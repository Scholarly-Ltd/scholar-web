import { type QueryClient, useMutation, useQueryClient } from '@tanstack/react-query'
import { lookupKeys } from '@/features/lookups'
import { sectionsService } from '../services/sections.service'
import type { SaveSectionRequest } from '../types/section.types'
import { sectionKeys } from './sectionKeys'

// The section list, and every section dropdown (e.g. the class form's), are now out of date.
function invalidateSections(queryClient: QueryClient) {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: sectionKeys.all }),
    queryClient.invalidateQueries({ queryKey: lookupKeys.allSections }),
  ])
}

/**
 * Adds a section, or updates one when the body has an id.
 */
export function useSaveSection() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (body: SaveSectionRequest) => sectionsService.save(body),
    onSuccess: () => invalidateSections(queryClient),
  })
}

export function useDeleteSection() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) => sectionsService.remove(id),
    onSuccess: () => invalidateSections(queryClient),
  })
}
