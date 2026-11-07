import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { type PaperSettingsValues, paperSettingsService } from '../services/paperSettings.service'
import { paperSettingsKeys } from './paperSettingsKeys'

/**
 * An institute's paper settings, or the caller's own institute's when no id is given.
 */
export function usePaperSettings(instituteId: number | undefined, enabled = true) {
  return useQuery({
    queryKey: paperSettingsKeys.detail(instituteId),
    queryFn: () => paperSettingsService.get(instituteId),
    enabled,
    // Switching institutes keeps the last one's values on screen (greyed out) until the next arrive.
    placeholderData: keepPreviousData,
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
