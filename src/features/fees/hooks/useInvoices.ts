import type { InvoiceFilter } from '../types/invoice.types'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import type { PageQuery } from '@/@types/paging'
import { feesService } from '../services/fees.service'
import { invoiceKeys } from './invoiceKeys'

export function useInvoices(query: PageQuery, status: InvoiceFilter) {
  return useQuery({
    queryKey: invoiceKeys.list(query, status),
    queryFn: () => feesService.invoices(query, status),
    // Keep showing the current page while the next one loads.
    placeholderData: keepPreviousData,
  })
}
