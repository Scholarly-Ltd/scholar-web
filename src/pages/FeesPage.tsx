import { Banknote, Eye, Mail, Wallet } from 'lucide-react'
import { useState } from 'react'
import { DataTable, type RowAction, rowIdFromId, useDataTableState } from '@/components/data-table'
import { EmptyState } from '@/components/ui/EmptyState'
import { Select } from '@/components/ui/Input'
import { TONES } from '@/components/ui/variants'
import { FILTER_LABELS, PAGE_TITLES, SEARCH_PLACEHOLDERS } from '@/constants/labels'
import {
  INVOICE_LABELS,
  INVOICE_STATUS_FILTERS,
  invoiceColumns,
  InvoiceDetailsDialog,
  type InvoiceListItem,
  RecordPaymentDialog,
  toInvoiceFilter,
  useInvoices,
  useSendReminder,
} from '@/features/fees'
import { useConfirm } from '@/hooks/useConfirm'
import { useInstituteColumnVisibility } from '@/hooks/useInstituteColumnVisibility'
import { PageHeader } from '@/layouts/components/PageHeader'

const FILTER_KEYS = ['status'] as const

export function FeesPage() {
  const columnVisibility = useInstituteColumnVisibility()

  const tableState = useDataTableState({ filterKeys: FILTER_KEYS })
  const status = toInvoiceFilter(tableState.filters.status)
  const invoices = useInvoices(tableState.query, status.value)
  const sendReminder = useSendReminder()
  const { confirm, dialog } = useConfirm()

  const [viewingId, setViewingId] = useState<number | null>(null)
  const [paying, setPaying] = useState<InvoiceListItem | null>(null)

  const invoiceActions = (invoice: InvoiceListItem): RowAction[] => {
    const settled = (invoice.balance ?? 0) <= 0

    return [
      { label: 'View details', icon: Eye, onSelect: () => setViewingId(invoice.id!) },
      { label: INVOICE_LABELS.recordPayment, icon: Banknote, disabled: settled, onSelect: () => setPaying(invoice) },
      {
        label: 'Send reminder',
        icon: Mail,
        disabled: settled,
        onSelect: () =>
          confirm({
            title: 'Send fee reminder',
            message: (
              <>
                Email a reminder about <strong className="text-gray-900">{invoice.period}</strong> fees to{' '}
                <strong className="text-gray-900">{invoice.studentName}</strong>'s guardian (or the student, if there's no guardian email)?
              </>
            ),
            confirmLabel: 'Send reminder',
            tone: TONES.primary,
            run: () => sendReminder.mutateAsync(invoice.id!),
          }),
      },
    ]
  }

  return (
    <>
      <PageHeader title={PAGE_TITLES.fees} />

      <DataTable
        label="Invoices"
        columns={invoiceColumns}
        query={invoices}
        state={tableState}
        columnVisibility={columnVisibility}
        getRowId={rowIdFromId}
        selectable
        rowActions={invoiceActions}
        searchPlaceholder={SEARCH_PLACEHOLDERS.student}
        toolbar={
          <div className="w-40">
            <Select
              aria-label={FILTER_LABELS.byStatus}
              value={status.key}
              onChange={(event) => tableState.setFilters({ status: event.target.value || null })}
            >
              {INVOICE_STATUS_FILTERS.map(({ key, label }) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </Select>
          </div>
        }
        emptyState={
          <EmptyState
            icon={Wallet}
            title={tableState.isFiltered ? 'No invoices match your search or filter' : 'No invoices yet'}
            description={tableState.isFiltered ? 'Try a different name or status.' : undefined}
          />
        }
      />

      {viewingId !== null && <InvoiceDetailsDialog key={viewingId} invoiceId={viewingId} onClose={() => setViewingId(null)} />}
      {paying && <RecordPaymentDialog key={paying.id} invoice={paying} onClose={() => setPaying(null)} />}
      {dialog}
    </>
  )
}
