import { type QueryClient, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { lookupKeys } from '@/features/lookups'
import { type InstituteFields, institutesService } from '../services/institutes.service'
import { instituteKeys } from './instituteKeys'

export function useInstitute(id: number | undefined) {
  return useQuery({
    queryKey: [...instituteKeys.all, 'detail', id],
    queryFn: () => institutesService.get(id!),
    enabled: id !== undefined,
  })
}

// The institute list and every institute dropdown are out of date.
function invalidateInstitutes(queryClient: QueryClient) {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: instituteKeys.all }),
    queryClient.invalidateQueries({ queryKey: lookupKeys.institutes }),
  ])
}

/**
 * Adds an institute (with its admin account), or updates one when the fields have an Id.
 */
export function useSaveInstitute() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ fields, logo }: { fields: InstituteFields; logo: File | null }) => institutesService.save(fields, logo),
    onSuccess: () => invalidateInstitutes(queryClient),
  })
}

export function useSetInstituteActive() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, active }: { id: number; active: boolean }) =>
      active ? institutesService.activate(id) : institutesService.deactivate(id),
    onSuccess: () => invalidateInstitutes(queryClient),
  })
}
