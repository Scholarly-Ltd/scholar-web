import { useQueryClient } from '@tanstack/react-query'
import { useCallback, useSyncExternalStore } from 'react'
import { getInstituteScope, setInstituteScope, subscribeToInstituteScope } from '@/services/institute-scope'

/**
 * The institute a super admin selected in the top bar (null for all institutes), and a setter
 * that switches to another one. Everything loaded so far belonged to the old choice, so switching
 * resets every query: pages on screen reload with the new institute's data.
 */
export function useInstituteScope() {
  const queryClient = useQueryClient()
  const instituteId = useSyncExternalStore(subscribeToInstituteScope, getInstituteScope)

  const setInstituteId = useCallback(
    (id: number | null) => {
      if (id === getInstituteScope()) {
        return
      }

      setInstituteScope(id)
      void queryClient.resetQueries()
    },
    [queryClient],
  )

  return { instituteId, setInstituteId }
}
