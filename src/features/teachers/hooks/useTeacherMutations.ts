import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { teachersService } from '../services/teachers.service'
import type { SaveTeacherRequest } from '../types/teacher.types'
import { teacherKeys } from './teacherKeys'

export function useTeacher(id: string | undefined) {
  return useQuery({
    queryKey: teacherKeys.detail(id!),
    queryFn: () => teachersService.get(id!),
    enabled: id !== undefined,
  })
}

// Every mutation leaves the list (and any open teacher) out of date.
function useTeacherMutation<TVariables>(mutationFn: (variables: TVariables) => Promise<unknown>) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: teacherKeys.all }),
  })
}

export const useSaveTeacher = () => useTeacherMutation((body: SaveTeacherRequest) => teachersService.save(body))

export const useDeleteTeacher = () => useTeacherMutation((id: string) => teachersService.remove(id))
