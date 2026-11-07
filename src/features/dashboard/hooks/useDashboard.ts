import { useQuery } from '@tanstack/react-query'
import { dashboardService } from '../services/dashboard.service'

const dashboardKeys = {
  all: ['dashboard'] as const,
}

export function useDashboard() {
  return useQuery({
    queryKey: dashboardKeys.all,
    queryFn: dashboardService.get,
  })
}
