import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '@/components/ui/Button'
import { Dialog } from '@/components/ui/Dialog'
import { FormField } from '@/components/ui/FormField'
import { Input, Select, Textarea } from '@/components/ui/Input'
import { toast } from '@/components/ui/toast'
import { BUTTON_VARIANTS, DIALOG_SIZES } from '@/components/ui/variants'
import { ACTION_LABELS, FIELD_LABELS } from '@/constants/labels'
import { PAYMENT_METHODS } from '@/constants/payment-methods'
import { applyFieldErrors } from '@/services/api-error'
import { todayInputValue } from '@/utils/dates'
import { formatMoney } from '@/utils/format'
import { optionalText } from '@/utils/validation'
import { INVOICE_LABELS } from '../constants'
import { useRecordPayment } from '../hooks/useInvoiceActions'
import type { InvoiceListItem } from '../types/invoice.types'

/**
 * The API accepts any positive amount; capping it at the balance keeps an invoice from being
 * overpaid by a typo.
 */
function paymentSchema(balance: number) {
  return z.object({
    amount: z
      .string()
      .refine((value) => Number(value) > 0, 'Enter an amount greater than zero.')
      .refine((value) => Number(value) <= balance, `That's more than the balance of ${formatMoney(balance)}.`),
    paidOn: z.string().min(1, 'Select the payment date.'),
    method: z.enum(PAYMENT_METHODS),
    note: optionalText(500),
  })
}

type PaymentForm = z.infer<ReturnType<typeof paymentSchema>>

export function RecordPaymentDialog({ invoice, onClose }: { invoice: InvoiceListItem; onClose: () => void }) {
  const balance = invoice.balance ?? 0
  const recordPayment = useRecordPayment()

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<PaymentForm>({
    resolver: zodResolver(paymentSchema(balance)),
    defaultValues: { amount: String(balance), paidOn: todayInputValue(), method: PAYMENT_METHODS[0], note: '' },
  })

  const close = () => {
    if (!isSubmitting) {
      onClose()
    }
  }

  const onSubmit = handleSubmit(async ({ amount, paidOn, method, note }) => {
    try {
      await recordPayment.mutateAsync({
        id: invoice.id!,
        body: { amount: Number(amount), paidOn, method, note: note.trim() || null },
      })
      onClose()
    } catch (error) {
      if (!applyFieldErrors(error, setError, ['amount', 'paidOn', 'method', 'note'])) {
        toast.error(error)
      }
    }
  })

  return (
    <Dialog
      open
      size={DIALOG_SIZES.lg}
      title={INVOICE_LABELS.recordPayment}
      onClose={close}
      footer={
        <>
          <Button variant={BUTTON_VARIANTS.secondary} onClick={close} disabled={isSubmitting}>
            {ACTION_LABELS.cancel}
          </Button>
          <Button type="submit" form="payment-form" loading={isSubmitting}>
            {INVOICE_LABELS.recordPayment}
          </Button>
        </>
      }
    >
      <form id="payment-form" onSubmit={onSubmit} noValidate className="space-y-4">
        <p className="text-sm text-gray-600">
          {invoice.studentName} · {invoice.period} · Balance <span className="font-medium text-gray-900">{formatMoney(balance)}</span>
        </p>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label={FIELD_LABELS.amount} htmlFor="payment-amount" error={errors.amount?.message} required>
            <Input
              id="payment-amount"
              type="number"
              inputMode="decimal"
              min="0"
              step="0.01"
              invalid={!!errors.amount}
              {...register('amount')}
            />
          </FormField>

          <FormField label="Paid on" htmlFor="payment-date" error={errors.paidOn?.message} required>
            <Input id="payment-date" type="date" max={todayInputValue()} invalid={!!errors.paidOn} {...register('paidOn')} />
          </FormField>
        </div>

        <FormField label="Method" htmlFor="payment-method" error={errors.method?.message}>
          <Select id="payment-method" {...register('method')}>
            {PAYMENT_METHODS.map((method) => (
              <option key={method} value={method}>
                {method}
              </option>
            ))}
          </Select>
        </FormField>

        <FormField label="Note" htmlFor="payment-note" error={errors.note?.message} hint="For example: a cheque or transaction number.">
          <Textarea id="payment-note" rows={2} invalid={!!errors.note} {...register('note')} />
        </FormField>
      </form>
    </Dialog>
  )
}
