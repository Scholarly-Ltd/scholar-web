import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '@/components/ui/Button'
import { Dialog } from '@/components/ui/Dialog'
import { FileInput } from '@/components/ui/FileInput'
import { FormField } from '@/components/ui/FormField'
import { Input, Select, Textarea } from '@/components/ui/Input'
import { LoadingDialog } from '@/components/ui/LoadingDialog'
import { toast } from '@/components/ui/toast'
import { BUTTON_VARIANTS, DIALOG_SIZES } from '@/components/ui/variants'
import { ACTION_LABELS, ENTITIES, FIELD_LABELS, formDialogLabels } from '@/constants/labels'
import { PAYMENT_METHODS } from '@/constants/payment-methods'
import { InstituteCombobox } from '@/features/lookups'
import { usePermissions } from '@/hooks/usePermissions'
import { applyFieldErrors } from '@/services/api-error'
import { toDateInputValue, todayInputValue } from '@/utils/dates'
import { checkFile, FILE_RULES } from '@/utils/files'
import { safeUrl } from '@/utils/url'
import { instituteIdField, optionalText, requiredText } from '@/utils/validation'
import { EXPENSE_LABELS } from '../constants'
import { useExpense, useSaveExpense } from '../hooks/useExpenseMutations'
import { EXPENSE_TYPES } from '../types/expense.types'

function expenseSchema(choosesInstitute: boolean) {
  return z.object({
    type: z.enum(EXPENSE_TYPES),
    name: requiredText('Name is required.', 150),
    invoiceNumber: optionalText(50),
    amount: z.string().refine((value) => value !== '' && Number(value) >= 0, 'Enter a valid amount.'),
    paymentThrough: z.enum(PAYMENT_METHODS),
    date: z.string().min(1, 'Date is required.'),
    detail: optionalText(1000),
    instituteId: instituteIdField(choosesInstitute),
    attachment: z
      .instanceof(File)
      .nullable()
      .superRefine((file, ctx) => {
        const problem = checkFile(file, FILE_RULES.attachment)

        if (problem) {
          ctx.addIssue({ code: 'custom', message: problem })
        }
      }),
  })
}

type ExpenseForm = z.infer<ReturnType<typeof expenseSchema>>

interface ExpenseFormDialogProps {
  /**
   * The expense to edit; leave it out to add one.
   */
  expenseId?: number
  onClose: () => void
}

export function ExpenseFormDialog({ expenseId, onClose }: ExpenseFormDialogProps) {
  const existing = useExpense(expenseId)

  const expense = existing.data

  return (
    <LoadingDialog
      loading={expenseId !== undefined && !existing.data}
      title={ACTION_LABELS.editEntity(ENTITIES.expense)}
      error={existing.error}
      onClose={onClose}
    >
      <ExpenseFormFields
        expenseId={expenseId}
        currentAttachment={safeUrl(expense?.attachmentUrl) ?? null}
        defaults={{
          type: expense?.type ?? EXPENSE_TYPES[0],
          name: expense?.name ?? '',
          invoiceNumber: expense?.invoiceNumber ?? '',
          amount: expense ? String(expense.amount ?? 0) : '',
          paymentThrough: expense?.paymentThrough ?? PAYMENT_METHODS[0],
          date: expense ? toDateInputValue(expense.date) : todayInputValue(),
          detail: expense?.detail ?? '',
          instituteId: expense?.instituteId ? String(expense.instituteId) : '',
          attachment: null,
        }}
        onClose={onClose}
      />
    </LoadingDialog>
  )
}

interface ExpenseFormFieldsProps {
  expenseId?: number
  currentAttachment: string | null
  defaults: ExpenseForm
  onClose: () => void
}

function ExpenseFormFields({ expenseId, currentAttachment, defaults, onClose }: ExpenseFormFieldsProps) {
  const { seesAllInstitutes } = usePermissions()
  const choosesInstitute = seesAllInstitutes
  const isEditing = expenseId !== undefined
  const labels = formDialogLabels(ENTITIES.expense, isEditing)

  const saveExpense = useSaveExpense()

  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ExpenseForm>({ resolver: zodResolver(expenseSchema(choosesInstitute)), defaultValues: defaults })

  const close = () => {
    if (!isSubmitting) {
      onClose()
    }
  }

  const onSubmit = handleSubmit(async (values) => {
    try {
      await saveExpense.mutateAsync({
        fields: {
          Id: expenseId,
          Type: values.type,
          Name: values.name,
          InvoiceNumber: values.invoiceNumber.trim(),
          Detail: values.detail.trim(),
          Amount: Number(values.amount),
          PaymentThrough: values.paymentThrough,
          Date: values.date,
          InstituteId: choosesInstitute ? Number(values.instituteId) : undefined,
        },
        attachment: values.attachment,
      })
      onClose()
    } catch (error) {
      const fields = ['type', 'name', 'invoiceNumber', 'amount', 'paymentThrough', 'date', 'detail', 'instituteId', 'attachment'] as const

      if (!applyFieldErrors(error, setError, fields)) {
        toast.error(error)
      }
    }
  })

  return (
    <Dialog
      open
      size={DIALOG_SIZES.lg}
      title={labels.title}
      onClose={close}
      footer={
        <>
          <Button variant={BUTTON_VARIANTS.secondary} onClick={close} disabled={isSubmitting}>
            {ACTION_LABELS.cancel}
          </Button>
          <Button type="submit" form="expense-form" loading={isSubmitting}>
            {labels.submit}
          </Button>
        </>
      }
    >
      <form id="expense-form" onSubmit={onSubmit} noValidate className="space-y-4">
        {choosesInstitute && (
          <FormField label={FIELD_LABELS.institute} htmlFor="expense-institute" error={errors.instituteId?.message} required>
            <Controller
              control={control}
              name="instituteId"
              render={({ field }) => (
                <InstituteCombobox
                  id="expense-institute"
                  ref={field.ref}
                  value={field.value}
                  onValueChange={field.onChange}
                  onBlur={field.onBlur}
                  invalid={!!errors.instituteId}
                />
              )}
            />
          </FormField>
        )}

        <FormField
          label={EXPENSE_LABELS.expense}
          htmlFor="expense-name"
          error={errors.name?.message}
          required
          hint="For example: Electricity bill for May."
        >
          <Input id="expense-name" autoComplete="off" invalid={!!errors.name} {...register('name')} />
        </FormField>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label={FIELD_LABELS.type} htmlFor="expense-type">
            <Select id="expense-type" {...register('type')}>
              {EXPENSE_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </Select>
          </FormField>

          <FormField label={FIELD_LABELS.date} htmlFor="expense-date" error={errors.date?.message} required>
            <Input id="expense-date" type="date" invalid={!!errors.date} {...register('date')} />
          </FormField>

          <FormField label={FIELD_LABELS.amount} htmlFor="expense-amount" error={errors.amount?.message} required>
            <Input
              id="expense-amount"
              type="number"
              inputMode="decimal"
              min="0"
              step="0.01"
              invalid={!!errors.amount}
              {...register('amount')}
            />
          </FormField>

          <FormField label={EXPENSE_LABELS.paidBy} htmlFor="expense-method">
            <Select id="expense-method" {...register('paymentThrough')}>
              {PAYMENT_METHODS.map((method) => (
                <option key={method} value={method}>
                  {method}
                </option>
              ))}
            </Select>
          </FormField>
        </div>

        <FormField label={EXPENSE_LABELS.invoiceNumber} htmlFor="expense-invoice" error={errors.invoiceNumber?.message}>
          <Input id="expense-invoice" autoComplete="off" invalid={!!errors.invoiceNumber} {...register('invoiceNumber')} />
        </FormField>

        <FormField label="Details" htmlFor="expense-detail" error={errors.detail?.message}>
          <Textarea id="expense-detail" invalid={!!errors.detail} {...register('detail')} />
        </FormField>

        <FormField
          label="Attachment"
          htmlFor="expense-attachment"
          error={errors.attachment?.message}
          hint={isEditing ? 'PDF or image, up to 10 MB. Leave empty to keep the current one.' : 'Optional. PDF or image, up to 10 MB.'}
        >
          <div className="space-y-2">
            {currentAttachment && (
              <a
                href={currentAttachment}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-medium text-brand-600 hover:text-brand-700"
              >
                View current attachment
              </a>
            )}
            <Controller
              control={control}
              name="attachment"
              render={({ field }) => (
                <FileInput
                  id="expense-attachment"
                  ref={field.ref}
                  accept={FILE_RULES.attachment.accept}
                  onFileChange={field.onChange}
                  onBlur={field.onBlur}
                  invalid={!!errors.attachment}
                />
              )}
            />
          </div>
        </FormField>
      </form>
    </Dialog>
  )
}
