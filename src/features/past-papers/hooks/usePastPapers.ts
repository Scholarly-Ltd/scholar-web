import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { dashboardKeys } from '@/features/dashboard'
import { pastPapersService } from '../services/past-papers.service'
import type { UploadPastPaperFields } from '../types/past-paper.types'
import { pastPaperKeys } from './pastPaperKeys'

/**
 * The papers a board set for one subject, newest year first; waits until both are known.
 */
export function usePastPapers(examBoardId: number | undefined, curriculumId: number | undefined) {
  return useQuery({
    queryKey: pastPaperKeys.list(examBoardId, curriculumId),
    queryFn: () => pastPapersService.list(examBoardId!, curriculumId!),
    enabled: examBoardId !== undefined && curriculumId !== undefined,
  })
}

// Every paper list, and the dashboard's past paper counts, are now out of date.
function useInvalidatePapers() {
  const queryClient = useQueryClient()

  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: pastPaperKeys.papers }),
      queryClient.invalidateQueries({ queryKey: dashboardKeys.all }),
    ])
}

export function useUploadPastPaper() {
  const invalidate = useInvalidatePapers()

  return useMutation({
    mutationFn: ({ fields, file }: { fields: UploadPastPaperFields; file: File }) => pastPapersService.upload(fields, file),
    onSuccess: invalidate,
  })
}

export function useDeletePastPaper() {
  const invalidate = useInvalidatePapers()

  return useMutation({
    mutationFn: (id: number) => pastPapersService.remove(id),
    onSuccess: invalidate,
  })
}
