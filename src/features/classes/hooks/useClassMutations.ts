import { type QueryClient, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { lookupKeys } from '@/features/lookups'
import { classesService } from '../services/classes.service'
import type { SaveClassRequest } from '../types/class.types'
import { classKeys } from './classKeys'

export function useClass(id: number | undefined) {
  return useQuery({
    queryKey: [...classKeys.all, 'detail', id],
    queryFn: () => classesService.get(id!),
    enabled: id !== undefined,
  })
}

// The class list and every class or section dropdown (class sections change too) are out of date.
function invalidateClasses(queryClient: QueryClient) {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: classKeys.all }),
    queryClient.invalidateQueries({ queryKey: lookupKeys.allClasses }),
    queryClient.invalidateQueries({ queryKey: lookupKeys.allSections }),
  ])
}

/**
 * Adds a class, or updates one when the body has an id.
 */
export function useSaveClass() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (body: SaveClassRequest) => classesService.save(body),
    onSuccess: () => invalidateClasses(queryClient),
  })
}

export function useDeleteClass() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) => classesService.remove(id),
    onSuccess: () => invalidateClasses(queryClient),
  })
}
