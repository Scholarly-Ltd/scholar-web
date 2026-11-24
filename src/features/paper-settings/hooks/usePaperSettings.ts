import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { type PaperSettingsValues, paperSettingsService } from '../services/paperSettings.service'
import { paperSettingsKeys } from './paperSettingsKeys'

/**
 * The paper settings of the caller's institute: their own, or the one a super admin picked in the top bar.
 */
export function usePaperSettings(enabled = true) {
  return useQuery({
    queryKey: paperSettingsKeys.detail,
    queryFn: paperSettingsService.get,
    enabled,
  })
}

/**
 * Every dropdown's choices (header layouts, fonts and the enum settings); fixed by the API, so
 * fetched once per session.
 */
export function usePaperSettingsOptions() {
  return useQuery({
    queryKey: paperSettingsKeys.options,
    queryFn: paperSettingsService.options,
    staleTime: Infinity,
  })
}

export function useSavePaperSettings() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ instituteId, values }: { instituteId: number; values: PaperSettingsValues }) =>
      paperSettingsService.save(instituteId, values),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: paperSettingsKeys.all }),
  })
}
