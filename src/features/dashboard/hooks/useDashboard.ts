import { keepPreviousData, useQuery } from '@tanstack/react-query'
import type { DateRange } from '@/components/ui/DateRangePicker'
import { dashboardService } from '../services/dashboard.service'

export const dashboardKeys = {
  all: ['dashboard'] as const,
  range: (range: DateRange | null) => ['dashboard', range] as const,
}

/**
 * The dashboard for a period; the last figures stay on screen while a new period loads.
 */
export function useDashboard(range: DateRange | null) {
  return useQuery({
    queryKey: dashboardKeys.range(range),
    queryFn: () => dashboardService.get(range),
    placeholderData: keepPreviousData,
  })
}
