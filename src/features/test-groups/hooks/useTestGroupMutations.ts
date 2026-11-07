import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { testGroupsService } from '../services/testGroups.service'
import type { SaveTestGroupRequest } from '../types/testGroup.types'
import { testGroupKeys } from './testGroupKeys'

export function useTestGroup(id: number | undefined) {
  return useQuery({
    queryKey: [...testGroupKeys.all, 'detail', id],
    queryFn: () => testGroupsService.get(id!),
    enabled: id !== undefined,
  })
}

/**
 * Adds a test group, or updates one when the body has an id.
 */
export function useSaveTestGroup() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (body: SaveTestGroupRequest) => testGroupsService.save(body),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: testGroupKeys.all }),
  })
}

export function useDeleteTestGroup() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) => testGroupsService.remove(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: testGroupKeys.all }),
  })
}
