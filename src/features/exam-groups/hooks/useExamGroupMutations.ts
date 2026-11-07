import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { examGroupsService } from '../services/examGroups.service'
import type { SaveExamGroupRequest } from '../types/examGroup.types'
import { examGroupKeys } from './examGroupKeys'

export function useExamGroup(id: number | undefined) {
  return useQuery({
    queryKey: [...examGroupKeys.all, 'detail', id],
    queryFn: () => examGroupsService.get(id!),
    enabled: id !== undefined,
  })
}

/**
 * Adds an exam group, or updates one when the body has an id.
 */
export function useSaveExamGroup() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (body: SaveExamGroupRequest) => examGroupsService.save(body),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: examGroupKeys.all }),
  })
}

export function useDeleteExamGroup() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) => examGroupsService.remove(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: examGroupKeys.all }),
  })
}
