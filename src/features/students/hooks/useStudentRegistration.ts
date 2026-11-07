import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { type StudentFields, type StudentPhotos, studentsService } from '../services/students.service'
import { studentKeys } from './studentKeys'

export function useAdmissionDefaults() {
  return useQuery({
    queryKey: [...studentKeys.all, 'admission-defaults'],
    queryFn: studentsService.admissionDefaults,
  })
}

/**
 * Registers a student, or updates one when the fields have an Id.
 */
export function useSaveStudent() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ fields, photos }: { fields: StudentFields; photos: StudentPhotos }) => studentsService.save(fields, photos),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: studentKeys.all }),
  })
}
