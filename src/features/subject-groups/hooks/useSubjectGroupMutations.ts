import { type QueryClient, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { lookupKeys } from '@/features/lookups'
import { subjectGroupsService } from '../services/subjectGroups.service'
import type { SaveSubjectGroupRequest } from '../types/subjectGroup.types'
import { subjectGroupKeys } from './subjectGroupKeys'

export function useSubjectGroup(id: number | undefined) {
  return useQuery({
    queryKey: [...subjectGroupKeys.all, 'detail', id],
    queryFn: () => subjectGroupsService.get(id!),
    enabled: id !== undefined,
  })
}

// The list and every subject-group dropdown (e.g. a test group's "Add test") are out of date.
function invalidateSubjectGroups(queryClient: QueryClient) {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: subjectGroupKeys.all }),
    queryClient.invalidateQueries({ queryKey: lookupKeys.allSubjectGroups }),
  ])
}

/**
 * Adds a subject group, or updates one when the body has an id.
 */
export function useSaveSubjectGroup() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (body: SaveSubjectGroupRequest) => subjectGroupsService.save(body),
    onSuccess: () => invalidateSubjectGroups(queryClient),
  })
}

export function useDeleteSubjectGroup() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) => subjectGroupsService.remove(id),
    onSuccess: () => invalidateSubjectGroups(queryClient),
  })
}
