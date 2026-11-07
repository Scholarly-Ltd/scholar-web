import { type QueryClient, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { lookupKeys } from '@/features/lookups'
import { subjectsService } from '../services/subjects.service'
import type { SaveSubjectRequest } from '../types/subject.types'
import { subjectKeys } from './subjectKeys'

export function useSubject(id: number | undefined) {
  return useQuery({
    queryKey: [...subjectKeys.all, 'detail', id],
    queryFn: () => subjectsService.get(id!),
    enabled: id !== undefined,
  })
}

// The subject list and every subject dropdown are out of date.
function invalidateSubjects(queryClient: QueryClient) {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: subjectKeys.all }),
    queryClient.invalidateQueries({ queryKey: lookupKeys.allSubjects }),
  ])
}

/**
 * Adds a subject, or updates one when the body has an id.
 */
export function useSaveSubject() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (body: SaveSubjectRequest) => subjectsService.save(body),
    onSuccess: () => invalidateSubjects(queryClient),
  })
}

export function useDeleteSubject() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) => subjectsService.remove(id),
    onSuccess: () => invalidateSubjects(queryClient),
  })
}
