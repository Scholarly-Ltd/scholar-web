import type { DateRange } from '@/components/ui/DateRangePicker'
import { api } from '@/services/api-client'
import { unwrap } from '@/services/api-error'
import { fromDateInputValue } from '@/utils/dates'

export const dashboardService = {
  // Records created in the range only; everything when there is none.
  get: (range: DateRange | null) =>
    unwrap(
      api.GET('/api/v1/dashboard', {
        params: {
          // The API's end is exclusive, so it's the start of the day after.
          query: range
            ? { From: fromDateInputValue(range.from).toISOString(), To: fromDateInputValue(range.to, 1).toISOString() }
            : undefined,
        },
      }),
    ),
}
