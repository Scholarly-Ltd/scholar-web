import { keepPreviousData, type QueryClient, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { PageQuery } from '@/@types/paging'
import { examsService } from '../services/exams.service'
import type { SaveExamRequest } from '../types/examGroup.types'
import { examGroupKeys } from './examGroupKeys'
import { examKeys } from './examKeys'

export function useExams(groupId: number, query: PageQuery) {
  return useQuery({
    queryKey: examKeys.list(groupId, query),
    queryFn: () => examsService.list(groupId, query),
    // Keep showing the current page while the next one loads.
    placeholderData: keepPreviousData,
  })
}

export function useExam(id: number | undefined) {
  return useQuery({
    queryKey: examKeys.detail(id),
    queryFn: () => examsService.get(id!),
    enabled: id !== undefined,
  })
}

// The exams list, and the groups list's exam counts, are out of date.
function invalidateExams(queryClient: QueryClient) {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: examKeys.all }),
    queryClient.invalidateQueries({ queryKey: examGroupKeys.all }),
  ])
}

/**
 * Adds an exam to the group, or updates the exam when an id is given.
 */
export function useSaveExam(groupId: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, body }: { id?: number; body: SaveExamRequest }) =>
      id === undefined ? examsService.create(groupId, body) : examsService.update(id, body),
    onSuccess: () => invalidateExams(queryClient),
  })
}

export function useDeleteExam() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) => examsService.remove(id),
    onSuccess: () => invalidateExams(queryClient),
  })
}
