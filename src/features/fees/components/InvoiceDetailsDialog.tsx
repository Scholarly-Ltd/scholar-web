import { Button } from '@/components/ui/Button'
import { Dialog } from '@/components/ui/Dialog'
import { LoadingDialog } from '@/components/ui/LoadingDialog'
import { BUTTON_VARIANTS, DIALOG_SIZES } from '@/components/ui/variants'
import { ACTION_LABELS, FIELD_LABELS } from '@/constants/labels'
import { formatDate, formatMoney } from '@/utils/format'
import { INVOICE_LABELS } from '../constants'
import { useInvoice } from '../hooks/useInvoiceActions'
import type { InvoiceDetailsDto } from '../types/invoice.types'
import { InvoiceStatusBadge } from './InvoiceStatusBadge'

export function InvoiceDetailsDialog({ invoiceId, onClose }: { invoiceId: number; onClose: () => void }) {
  const invoice = useInvoice(invoiceId)

  return (
    <LoadingDialog loading={!invoice.data} title="Invoice" error={invoice.error} onClose={onClose}>
      {invoice.data && <InvoiceDetails invoice={invoice.data} onClose={onClose} />}
    </LoadingDialog>
  )
}

function InvoiceDetails({ invoice, onClose }: { invoice: InvoiceDetailsDto; onClose: () => void }) {
  const { studentName, rollNumber, className, section, period, dueDate, status, isOverdue, items, payments, total, paid, balance } = invoice
  const classLabel = [className, section].filter(Boolean).join(' · ')

  return (
    <Dialog
      open
      size={DIALOG_SIZES.lg}
      title={`Invoice · ${period}`}
      onClose={onClose}
      footer={
        <Button variant={BUTTON_VARIANTS.secondary} onClick={onClose}>
          {ACTION_LABELS.close}
        </Button>
      }
    >
      <div className="space-y-6 text-sm">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="font-medium text-gray-900">{studentName}</p>
            <p className="text-gray-500">{[rollNumber && `Roll no. ${rollNumber}`, classLabel].filter(Boolean).join(' · ') || '—'}</p>
            <p className="mt-1 text-gray-500">
              {INVOICE_LABELS.due} {formatDate(dueDate)}
            </p>
          </div>
          <InvoiceStatusBadge status={status} isOverdue={isOverdue} />
        </div>

        <section aria-labelledby="invoice-items">
          <h3 id="invoice-items" className="mb-2 text-xs font-medium tracking-wide text-gray-500 uppercase">
            {FIELD_LABELS.fees}
          </h3>
          <table className="w-full">
            <tbody className="divide-y divide-gray-100">
              {items?.map((item, index) => (
                <tr key={index}>
                  <td className="py-2 text-gray-600">{item.description}</td>
                  <td className="py-2 text-right whitespace-nowrap text-gray-900 tabular-nums">{formatMoney(item.amount)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot className="border-t border-gray-200">
              <Total label={INVOICE_LABELS.total} value={total} />
              <Total label={INVOICE_LABELS.paid} value={paid} />
              <Total label={INVOICE_LABELS.balance} value={balance} strong />
            </tfoot>
          </table>
        </section>

        <section aria-labelledby="invoice-payments">
          <h3 id="invoice-payments" className="mb-2 text-xs font-medium tracking-wide text-gray-500 uppercase">
            Payments
          </h3>
          {payments?.length ? (
            <table className="w-full">
              <tbody className="divide-y divide-gray-100">
                {payments.map((payment) => (
                  <tr key={payment.id}>
                    <td className="py-2 whitespace-nowrap text-gray-600">{formatDate(payment.paidOn)}</td>
                    <td className="py-2 text-gray-600">
                      {payment.method}
                      {payment.note && <span className="block text-xs text-gray-500">{payment.note}</span>}
                    </td>
                    <td className="py-2 text-right whitespace-nowrap text-gray-900 tabular-nums">{formatMoney(payment.amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="text-gray-500">No payments yet.</p>
          )}
        </section>
      </div>
    </Dialog>
  )
}

function Total({ label, value, strong = false }: { label: string; value: number | undefined; strong?: boolean }) {
  return (
    <tr>
      <td className={strong ? 'pt-2 font-medium text-gray-900' : 'pt-2 text-gray-500'}>{label}</td>
      <td className={`pt-2 text-right whitespace-nowrap tabular-nums ${strong ? 'font-medium text-gray-900' : 'text-gray-600'}`}>
        {formatMoney(value)}
      </td>
    </tr>
  )
}
