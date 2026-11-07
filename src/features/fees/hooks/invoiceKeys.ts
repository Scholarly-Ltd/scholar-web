import type { InvoiceFilter } from '../types/invoice.types'
import type { PageQuery } from '@/@types/paging'

export const invoiceKeys = {
  all: ['invoices'] as const,
  list: (query: PageQuery, status: InvoiceFilter) => [...invoiceKeys.all, 'list', query, status] as const,
}
