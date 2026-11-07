import { useMutation, useQueryClient } from '@tanstack/react-query'
import { studentsService } from '../services/students.service'
import { studentKeys } from './studentKeys'

export function useSetStudentActive() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, active }: { id: number; active: boolean }) =>
      active ? studentsService.activate(id) : studentsService.deactivate(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: studentKeys.all }),
  })
}
