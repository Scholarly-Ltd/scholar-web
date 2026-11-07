import { useMutation, useQueryClient } from '@tanstack/react-query'
import { papersService } from '../services/papers.service'
import { paperKeys } from './paperKeys'

export function useDeletePaper() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) => papersService.remove(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: paperKeys.all }),
  })
}
