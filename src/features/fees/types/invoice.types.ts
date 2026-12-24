import type { components } from '@/@types/api'
import { FILTER_LABELS } from '@/constants/labels'
import { INVOICE_LABELS } from '../constants'

export type InvoiceListItem = components['schemas']['InvoiceListItem']

export type InvoiceDetailsDto = components['schemas']['InvoiceDetailsDto']

export type InvoiceFilter = components['schemas']['InvoiceFilter']

export type InvoiceStatus = components['schemas']['InvoiceStatus']

/**
 * The API's InvoiceStatus values; it sends them by name.
 */
export const INVOICE_STATUSES = {
  unpaid: 'Unpaid',
  partial: 'Partial',
  paid: 'Paid',
} as const satisfies Record<string, InvoiceStatus>

/**
 * The status filter. `key` is what the URL keeps; `value` is the API's InvoiceFilter name.
 */
export const INVOICE_STATUS_FILTERS = [
  { key: '', label: FILTER_LABELS.allStatuses, value: 'All' },
  { key: 'unpaid', label: 'Unpaid', value: 'Unpaid' },
  { key: 'partial', label: 'Partly paid', value: 'Partial' },
  { key: 'paid', label: INVOICE_LABELS.paid, value: 'Paid' },
  { key: 'overdue', label: INVOICE_LABELS.overdue, value: 'Overdue' },
] as const satisfies readonly { key: string; label: string; value: InvoiceFilter }[]

/**
 * The filter a URL key names; an unknown key shows everything.
 */
export function toInvoiceFilter(key: string): (typeof INVOICE_STATUS_FILTERS)[number] {
  return INVOICE_STATUS_FILTERS.find((filter) => filter.key === key) ?? INVOICE_STATUS_FILTERS[0]
}

export type RecordPaymentRequest = components['schemas']['RecordPaymentRequest']
