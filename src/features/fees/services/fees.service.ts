import type { PageQuery } from '@/@types/paging'
import type { InvoiceFilter } from '../types/invoice.types'
import { api } from '@/services/api-client'
import { unwrap } from '@/services/api-error'
import { toPageRequest } from '@/utils/paging'
import type { RecordPaymentRequest } from '../types/invoice.types'

export const feesService = {
  invoices: (query: PageQuery, status: InvoiceFilter) =>
    unwrap(api.POST('/api/v1/fees/invoices', { body: { ...toPageRequest(query), status } })),

  invoice: (id: number) => unwrap(api.GET('/api/v1/fees/invoices/{id}', { params: { path: { id } } })),

  recordPayment: (id: number, body: RecordPaymentRequest) =>
    unwrap(api.POST('/api/v1/fees/invoices/{id}/payments', { params: { path: { id } }, body })),

  // Emails the guardian (or the student); fails when neither has an email on file.
  sendReminder: (id: number) => unwrap(api.POST('/api/v1/fees/invoices/{id}/reminder', { params: { path: { id } } })),
}
