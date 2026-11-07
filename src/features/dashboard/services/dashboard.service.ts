import { api } from '@/services/api-client'
import { unwrap } from '@/services/api-error'

export const dashboardService = {
  get: () => unwrap(api.GET('/api/v1/dashboard')),
}
