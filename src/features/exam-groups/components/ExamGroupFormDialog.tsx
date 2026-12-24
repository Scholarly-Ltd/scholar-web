import { zodResolver } from '@hookform/resolvers/zod'
import type { components } from '@/@types/api'
import { Controller, useForm } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '@/components/ui/Button'
import { Dialog } from '@/components/ui/Dialog'
import { FormField } from '@/components/ui/FormField'
import { Input, Select, Textarea } from '@/components/ui/Input'
import { LoadingDialog } from '@/components/ui/LoadingDialog'
import { toast } from '@/components/ui/toast'
import { BUTTON_VARIANTS, DIALOG_SIZES } from '@/components/ui/variants'
import { ACTION_LABELS, ENTITIES, FIELD_LABELS, formDialogLabels } from '@/constants/labels'
import { InstituteCombobox } from '@/features/lookups'
import { usePermissions } from '@/hooks/usePermissions'
import { applyFieldErrors } from '@/services/api-error'
import { toApiDateTime, toDateInputValue } from '@/utils/dates'
import { instituteIdField, optionalText, requiredText } from '@/utils/validation'
import { useExamGroup, useSaveExamGroup } from '../hooks/useExamGroupMutations'
import { EXAM_TYPES } from '../types/examGroup.types'

function examGroupSchema(choosesInstitute: boolean) {
  return z.object({
    name: requiredText('Name is required.', 100),
    examType: z.enum(EXAM_TYPES),
    date: z.string(),
    description: optionalText(500),
    instituteId: instituteIdField(choosesInstitute),
  })
}

type ExamGroupForm = z.infer<ReturnType<typeof examGroupSchema>>

interface ExamGroupFormDialogProps {
  /**
   * The group to edit; leave it out to add one.
   */
  groupId?: number
  onClose: () => void
}

export function ExamGroupFormDialog({ groupId, onClose }: ExamGroupFormDialogProps) {
  const existing = useExamGroup(groupId)

  const group = existing.data

  return (
    <LoadingDialog
      loading={groupId !== undefined && !existing.data}
      title={ACTION_LABELS.editEntity(ENTITIES.examGroup)}
      error={existing.error}
      onClose={onClose}
    >
      <ExamGroupFormFields
        groupId={groupId}
        // The API has a single term type ("Term") today; keep whatever the group has.
        termType={group?.termType ?? 'Term'}
        defaults={{
          name: group?.name ?? '',
          examType: group?.examType ?? EXAM_TYPES[0],
          date: toDateInputValue(group?.date),
          description: group?.description ?? '',
          instituteId: group ? String(group.instituteId) : '',
        }}
        onClose={onClose}
      />
    </LoadingDialog>
  )
}

interface ExamGroupFormFieldsProps {
  groupId?: number
  termType: components['schemas']['ExamTermType']
  defaults: ExamGroupForm
  onClose: () => void
}

function ExamGroupFormFields({ groupId, termType, defaults, onClose }: ExamGroupFormFieldsProps) {
  const { seesAllInstitutes } = usePermissions()
  const choosesInstitute = seesAllInstitutes
  const isEditing = groupId !== undefined
  const labels = formDialogLabels(ENTITIES.examGroup, isEditing)

  const saveGroup = useSaveExamGroup()

  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ExamGroupForm>({ resolver: zodResolver(examGroupSchema(choosesInstitute)), defaultValues: defaults })

  const close = () => {
    if (!isSubmitting) {
      onClose()
    }
  }

  const onSubmit = handleSubmit(async (values) => {
    try {
      await saveGroup.mutateAsync({
        id: groupId ?? null,
        name: values.name,
        examType: values.examType,
        date: toApiDateTime(values.date),
        termType,
        description: values.description.trim() || null,
        instituteId: choosesInstitute ? Number(values.instituteId) : null,
      })
      onClose()
    } catch (error) {
      if (!applyFieldErrors(error, setError, ['name', 'examType', 'date', 'description', 'instituteId'])) {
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
          <Button type="submit" form="exam-group-form" loading={isSubmitting}>
            {labels.submit}
          </Button>
        </>
      }
    >
      <form id="exam-group-form" onSubmit={onSubmit} noValidate className="space-y-4">
        {choosesInstitute && (
          <FormField label={FIELD_LABELS.institute} htmlFor="exam-group-institute" error={errors.instituteId?.message} required>
            <Controller
              control={control}
              name="instituteId"
              render={({ field }) => (
                <InstituteCombobox
                  id="exam-group-institute"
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
          label={FIELD_LABELS.name}
          htmlFor="exam-group-name"
          error={errors.name?.message}
          required
          hint="For example: Mid-term 2026."
        >
          <Input id="exam-group-name" autoComplete="off" invalid={!!errors.name} {...register('name')} />
        </FormField>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label={FIELD_LABELS.type} htmlFor="exam-group-type" error={errors.examType?.message}>
            <Select id="exam-group-type" {...register('examType')}>
              {EXAM_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </Select>
          </FormField>

          <FormField label={FIELD_LABELS.date} htmlFor="exam-group-date" error={errors.date?.message}>
            <Input id="exam-group-date" type="date" invalid={!!errors.date} {...register('date')} />
          </FormField>
        </div>

        <FormField label={FIELD_LABELS.description} htmlFor="exam-group-description" error={errors.description?.message}>
          <Textarea id="exam-group-description" invalid={!!errors.description} {...register('description')} />
        </FormField>
      </form>
    </Dialog>
  )
}
